import bcrypt from 'bcryptjs';

export class PasswordUtil {
  static async hash(plain: string): Promise<string> {
    return bcrypt.hash(plain, 12);
  }

  static async verify(plain: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plain, hash);
  }
}
