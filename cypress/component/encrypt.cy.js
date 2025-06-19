import {hashPassword, verifyPasswordToHash} from "../../src/utilities/encrypt-util.js";

describe('password encryption test', () => {
  it ('hashes string 1234 and confirms if hash matches fresh hash', () => {
    const hash = hashPassword('1234');
    expect(verifyPasswordToHash('1234', hash)).to.equal(true);
  })

  it ('hashes string 1234 and confirms it does not match 4321', () => {
    const hash = hashPassword('1234');
    expect(verifyPasswordToHash('4321', hash)).to.equal(false);
  })

  it ('hashes string kilroywashere and confirms if hash matches fresh hash', () => {
    const hash = hashPassword('kilroywashere');
    expect(verifyPasswordToHash('kilroywashere', hash)).to.equal(true);
  })
});
