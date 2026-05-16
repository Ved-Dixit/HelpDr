import * as SQLite from 'expo-sqlite';

let db = null;

async function openDb() {
    if (db) {
        return db;
    }
    
    try {
        db = await SQLite.openDatabaseAsync('helpdr.db');
        console.log('Database opened successfully');
        return db;
    } catch (error) {
        console.error('Error opening database:', error);
        throw error;
    }
}

export const initDB = async () => {
    try {
        console.log('Initializing database...');
        const database = await openDb();
        
        await database.execAsync(`
            CREATE TABLE IF NOT EXISTS cases (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                description TEXT NOT NULL,
                date TEXT NOT NULL
            );
        `);
        
        console.log('Database initialized successfully');
        return database;
    } catch (error) {
        console.error('Error initializing database:', error);
        
        // Fallback: try with legacy SQLite approach
        try {
            console.log('Trying legacy SQLite approach...');
            db = SQLite.openDatabase('helpdr.db');
            
            return new Promise((resolve, reject) => {
                db.transaction(
                    tx => {
                        tx.executeSql(
                            'CREATE TABLE IF NOT EXISTS cases (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, description TEXT NOT NULL, date TEXT NOT NULL);',
                            [],
                            () => {
                                console.log('Database initialized with legacy method');
                                resolve(db);
                            },
                            (_, error) => {
                                console.error('Legacy database init failed:', error);
                                reject(error);
                            }
                        );
                    }
                );
            });
        } catch (legacyError) {
            console.error('Legacy database approach also failed:', legacyError);
            throw legacyError;
        }
    }
};

export const insertCase = async (title, description, date) => {
    try {
        const database = await openDb();
        
        if (database.runAsync) {
            // New API
            const result = await database.runAsync(
                'INSERT INTO cases (title, description, date) VALUES (?, ?, ?);',
                [title, description, date]
            );
            return result;
        } else {
            // Legacy API
            return new Promise((resolve, reject) => {
                database.transaction(tx => {
                    tx.executeSql(
                        'INSERT INTO cases (title, description, date) VALUES (?, ?, ?);',
                        [title, description, date],
                        (_, result) => resolve(result),
                        (_, error) => reject(error)
                    );
                });
            });
        }
    } catch (error) {
        console.error('Error inserting case:', error);
        throw error;
    }
};

export const fetchCases = async () => {
    try {
        const database = await openDb();
        
        if (database.getAllAsync) {
            // New API
            const allRows = await database.getAllAsync('SELECT * FROM cases ORDER BY id DESC;');
            return allRows;
        } else {
            // Legacy API
            return new Promise((resolve, reject) => {
                database.transaction(tx => {
                    tx.executeSql(
                        'SELECT * FROM cases ORDER BY id DESC;',
                        [],
                        (_, { rows }) => resolve(rows._array),
                        (_, error) => reject(error)
                    );
                });
            });
        }
    } catch (error) {
        console.error('Error fetching cases:', error);
        // Return empty array instead of throwing to prevent app crash
        return [];
    }
};