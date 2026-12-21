-- DESTRUCTIVE: drops the entire initial schema. Never run against valuable data without explicit approval and backup.
DROP TABLE IF EXISTS recommendation_histories;
DROP TABLE IF EXISTS decision_matrices;
DROP TABLE IF EXISTS criteria;
DROP TABLE IF EXISTS recipes;
DROP TABLE IF EXISTS beef_cuts;
DROP TABLE IF EXISTS users;
