/*
 * SQLite voor CsBox in WASM: de amalgamation van sqlite.org, meegecompileerd
 * met de thread-instellingen van de .NET-runtime, met de opties die de
 * provider van SQLitePCLRaw (e_sqlite3) verwacht
 */
#define SQLITE_THREADSAFE 1
#define SQLITE_DEFAULT_FOREIGN_KEYS 1
#define SQLITE_DQS 0
#define SQLITE_ENABLE_COLUMN_METADATA 1
#define SQLITE_ENABLE_SNAPSHOT 1
#define SQLITE_ENABLE_FTS5 1
#include "sqlite3.c"

/* versleuteling (SEE/SQLCipher) zit niet in deze build: de provider importeert de functies wel */
int sqlite3_key(sqlite3 *db, const void *pKey, int nKey) { return SQLITE_ERROR; }
int sqlite3_key_v2(sqlite3 *db, const char *zDbName, const void *pKey, int nKey) { return SQLITE_ERROR; }
int sqlite3_rekey(sqlite3 *db, const void *pKey, int nKey) { return SQLITE_ERROR; }
int sqlite3_rekey_v2(sqlite3 *db, const char *zDbName, const void *pKey, int nKey) { return SQLITE_ERROR; }
