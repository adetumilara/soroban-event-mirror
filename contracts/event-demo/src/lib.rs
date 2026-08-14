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
