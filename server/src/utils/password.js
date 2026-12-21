import bcrypt from "bcryptjs";

export const BCRYPT_ROUNDS = 12;

// Pre-hashed dummy value for constant-time login mitigation when user isn't found
const DUMMY_HASH = "$2a$12$R9h/cIPz0gi.URNNX3kh2OPST9/PgBkqquzi.Ss7KIUgO2t0jWMUW";

export async function hashPassword(password) {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

export async function dummyVerifyPassword(password) {
  await bcrypt.compare(password, DUMMY_HASH);
  return false;
}
