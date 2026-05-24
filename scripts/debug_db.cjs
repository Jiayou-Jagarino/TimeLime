const Database = require('better-sqlite3');
const path = require('path');

const db = new Database('timelime.db');

console.log('--- DATABASE DEBUG ---');
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
console.log('Tables:', tables.map(t => t.name));

if (tables.some(t => t.name === 'profiles')) {
    const columns = db.prepare("PRAGMA table_info(profiles)").all();
    console.log('Columns in profiles:', columns.map(c => c.name));
    
    const profiles = db.prepare("SELECT * FROM profiles").all();
    console.log('Profile Data (limit 5):', JSON.stringify(profiles.slice(0, 5), null, 2));
} else {
    console.log('Profiles table not found!');
}
