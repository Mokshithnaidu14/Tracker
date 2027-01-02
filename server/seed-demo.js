// [DOC] Creates or resets the demo account and its sample glucose readings.
// Run "npm run seed:demo" from the server folder. Only the demo user's data is changed.
import path from "node:path";
import {fileURLToPath} from "node:url";
import dotenv from "dotenv";
import bcrypt from "bcrypt";

// [DOC] Load server/.env before creating the shared pool, so the script also works from other folders.
const serverDir = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({path: path.join(serverDir, ".env")});
const {default: pool} = await import("./db.js");

// [DOC] Demo account used to show the app. The password is hashed before it is saved.
const DEMO_NAME = "Demo User";
const DEMO_EMAIL = "demo@sweety.app";
const DEMO_PASSWORD = process.env.DEMO_PASSWORD || "Demo@123";

// [DOC] The four allowed time slots, in the order they occur during a day.
const SLOTS = ["Morning (fasting)", "After breakfast", "After lunch", "After dinner"];

// [DOC] Usual glucose ranges (mg/dl) for each slot, as [lowest, highest].
const RANGES = [[85, 135], [110, 195], [120, 210], [115, 205]];

// [DOC] Returns a local date as "YYYY-MM-DD". Using local time avoids shifting the date in India.
function formatDate(date) {
    return date.getFullYear() + "-" +
        String(date.getMonth() + 1).padStart(2, "0") + "-" +
        String(date.getDate()).padStart(2, "0");
}

// [DOC] Fixed-seed random number generator. The same date always produces the same readings,
// so running this script again gives repeatable demo data.
function createRandom(date) {
    let seed = 20261201;
    for (const character of date) {
        seed = Math.imul(seed ^ character.charCodeAt(0), 16777619) >>> 0;
    }
    return function random() {
        seed = (seed + 0x6D2B79F5) >>> 0;
        let t = seed;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

// [DOC] Generates readings from the first day of the previous month through today (inclusive).
function generateReadings(now) {
    // [DOC] JavaScript converts month -1 into December of the previous year automatically.
    const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const today = formatDate(now);
    const readings = [];

    // [DOC] Today only contains slots that would normally have happened by the current time.
    // Early in the morning, include the fasting reading so the daily report is not empty.
    const hour = now.getHours();
    let todayCount = 1;
    if (hour >= 10) todayCount = 2;
    if (hour >= 15) todayCount = 3;
    if (hour >= 21) todayCount = 4;

    // [DOC] Loop one calendar day at a time. The loop never goes past today.
    for (let day = 0; ; day++) {
        const current = new Date(start.getFullYear(), start.getMonth(), start.getDate() + day);
        const date = formatDate(current);
        if (date > today) break;

        const random = createRandom(date);
        // [DOC] Whole number between min and max, including both ends.
        const integer = (min, max) => min + Math.floor(random() * (max - min + 1));
        const isToday = date === today;

        // [DOC] On some past days, one slot is missed, just as a real user might forget a reading.
        let missedSlot = random() < 0.05 ? integer(0, SLOTS.length - 1) : -1;
        // [DOC] Guarantee at least a few missed slots in the previous month.
        if (day === 5) missedSlot = 2;
        if (day === 16) missedSlot = 3;
        if (day === 26) missedSlot = 1;
        if (isToday) missedSlot = -1;

        // [DOC] Pick a few days for occasional high spikes and low readings.
        let specialSlot = -1;
        let specialValue = 0;
        if (day === 3 || day === 13 || day === 24) {
            specialSlot = day === 13 ? 2 : 3;
            specialValue = integer(230, 260);
        } else if (day === 9 || day === 20 || day === 29) {
            specialSlot = 0;
            specialValue = integer(70, 72);
        } else if (day >= 31 && !isToday && day % 9 === 0) {
            specialSlot = 3;
            specialValue = integer(230, 260);
        }

        const count = isToday ? todayCount : SLOTS.length;
        for (let i = 0; i < count; i++) {
            // [DOC] Get the usual range for this time slot.
            const [min, max] = RANGES[i];
            // [DOC] Average two random numbers so values lean toward the lower-middle of the range.
            let value = min + Math.floor(((random() + random()) / 2) * (max - min + 1));
            if (i === specialSlot) {
                value = specialValue;
            } else if (i === missedSlot) {
                continue;
            }
            readings.push({reading_date: date, slot: SLOTS[i], value});
        }
    }
    return {start: formatDate(start), today, readings};
}

// [DOC] Saves everything in one transaction: if any step fails, all of this run's changes are undone.
async function seedDemo() {
    const now = new Date();
    const {start, today, readings} = generateReadings(now);
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        // [DOC] Prevent two copies of this seed script from changing the demo data at the same time.
        await client.query("SELECT pg_advisory_xact_lock(20261201)");

        // [DOC] Find the demo account by its exact email address.
        const existing = await client.query(
            "SELECT id, name, password_hash FROM users WHERE email = $1 FOR UPDATE",
            [DEMO_EMAIL]
        );
        let userId;
        if (existing.rows.length) {
            const user = existing.rows[0];
            // [DOC] Stop if this email belongs to an account that is not named "Demo User".
            if (user.name !== DEMO_NAME) {
                throw new Error(DEMO_EMAIL + " already exists with a different name. No data was changed.");
            }
            userId = user.id;
            // [DOC] Restore the demo password only if it was changed, using the same bcrypt settings as signup.
            if (!(await bcrypt.compare(DEMO_PASSWORD, user.password_hash))) {
                const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);
                await client.query(
                    "UPDATE users SET password_hash = $1 WHERE id = $2 AND email = $3",
                    [passwordHash, userId, DEMO_EMAIL]
                );
            }
            console.log("Reusing demo user:", DEMO_EMAIL);
        } else {
            // [DOC] Hash the password exactly like signup: bcrypt with 12 rounds.
            const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);
            const created = await client.query(
                "INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3) RETURNING id",
                [DEMO_NAME, DEMO_EMAIL, passwordHash]
            );
            userId = created.rows[0].id;
            console.log("Created demo user:", DEMO_EMAIL);
        }

        // [DOC] Delete only the demo user's previous readings, then insert the fresh ones.
        const deleted = await client.query(
            "DELETE FROM readings WHERE user_id = $1 AND user_id IN (SELECT id FROM users WHERE email = $2)",
            [userId, DEMO_EMAIL]
        );
        for (const reading of readings) {
            await client.query(
                "INSERT INTO readings (user_id,reading_date,slot,value) VALUES ($1,$2,$3,$4)",
                [userId, reading.reading_date, reading.slot, reading.value]
            );
        }

        await client.query("COMMIT");
        console.log("Deleted " + deleted.rowCount + " old demo readings.");
        console.log("Inserted " + readings.length + " demo readings from " + start + " to " + today + ".");
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
}

// [DOC] Always close the database pool so the command exits.
try {
    await seedDemo();
} catch (error) {
    console.error("Could not seed demo data:", error.message);
    process.exitCode = 1;
} finally {
    await pool.end();
}
