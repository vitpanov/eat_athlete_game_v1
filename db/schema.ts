import {sqliteTable,text,integer,index} from 'drizzle-orm/sqlite-core';

// A room links two anonymous race attempts. No account data or camp data.
export const races = sqliteTable('races',{
 code:text('code').primaryKey(),
 city:integer('city').notNull(),
 host:text('host').notNull(),
 guest:text('guest'),
 a:text('a').notNull(),
 b:text('b'),
 readyA:integer('readyA').default(0).notNull(),
 readyB:integer('readyB').default(0).notNull(),
 start:integer('start'),
 updated:integer('updated').notNull()
},t=>[index('races_expiry').on(t.updated)]);
