export default class Account {
    constructor({id, username, email, password, credits, unlocks, activeModifiers} = {}) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.password = password;
        this.credits = credits;
        this.unlocks = unlocks;
        this.activeModifiers = activeModifiers;
    }
}
