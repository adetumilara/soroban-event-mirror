#![no_std]

use soroban_sdk::{contract, contractimpl, symbol_short, Address, Env, String};

#[contract]
pub struct EventDemoContract;

#[contractimpl]
impl EventDemoContract {
    pub fn deposit(env: Env, from: Address, amount: i128, asset: String) {
        from.require_auth();

        // Topic: ("deposit", from)
        // Payload: (amount, asset)
        env.events()
            .publish((symbol_short!("deposit"), from), (amount, asset));
    }

    pub fn release(env: Env, stream_id: String, recipient: Address, amount: i128) {
        recipient.require_auth();

        // Topic: ("release", recipient)
        // Payload: (stream_id, amount)
        env.events()
            .publish((symbol_short!("release"), recipient), (stream_id, amount));
    }
}

#[cfg(test)]
mod test {
    extern crate std;

    use super::*;
    use soroban_sdk::{testutils::Address as _, Address, Env, String};

    #[test]
    fn emits_events() {
        let env = Env::default();
        let contract_id = env.register_contract(None, EventDemoContract);
        let client = EventDemoContractClient::new(&env, &contract_id);
        let user = Address::generate(&env);

        client.deposit(&user, &100, &String::from_str(&env, "XLM"));
        client.release(&String::from_str(&env, "stream_001"), &user, &50);

        assert_eq!(env.events().all().len(), 2);
    }
}
