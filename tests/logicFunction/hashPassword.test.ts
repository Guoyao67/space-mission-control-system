import { hashPassword } from '../../src/helperFunction/hashPassword';


describe('hashPassword function test', () => {
  
  test('1. should return a valid 64-character hex string (SHA-256 format)', () => {
    const password = 'MySecretPassword123!';
    const hash = hashPassword(password);
    
    //return type should be string
    expect(typeof hash).toBe('string');
    //length shoule be 64 characters for SHA-256
    expect(hash.length).toBe(64);
    // should only contain hexadecimal characters (0-9, a-f)
    expect(/^[a-f0-9]{64}$/i.test(hash)).toBe(true);
  });

  test('2. should consistently return the exact same hash for the same password', () => {
    const password = 'ConsistentPassword456';
    const hash1 = hashPassword(password);
    const hash2 = hashPassword(password);
    
    //same input should have the same hash output
    expect(hash1).toBe(hash2);
  });

  test('3. should return completely different hashes for different passwords', () => {
    
    const hash1 = hashPassword('password123');
    const hash2 = hashPassword('Password123'); 
    const hash3 = hashPassword('password124');
    
    expect(hash1).not.toBe(hash2);
    expect(hash1).not.toBe(hash3);
    expect(hash2).not.toBe(hash3);
  });

  test('4. the output hash must absolutely not expose the plaintext password', () => {
    const password = 'qwertyuiop';
    const hash = hashPassword(password);
    
    //should differ from the original password
    expect(hash).not.toBe(password);
    // no origin password inside
    expect(hash).not.toContain(password);
  });

  test('5. should handle an empty string gracefully', () => {
    
    const hash = hashPassword('');
    
    expect(typeof hash).toBe('string');
    expect(hash.length).toBe(64);
  });

});