#![no_std]

use soroban_sdk::{contract, contractimpl, contracttype, symbol_short, Address, Env, String};

#[contracttype]
#[derive(Clone)]
pub struct Stream {
    pub sender: Address,
    pub recipient: Address,
    pub balance: i128,
    pub rate_per_second: i128,
    pub active: bool,
}

#[contracttype]
pub enum DataKey {
    Stream(String),
}

#[contract]
pub struct EventDemoContract;

#[contractimpl]
impl EventDemoContract {
    pub fn start_stream(
        env: Env,
        stream_id: String,
        sender: Address,
        recipient: Address,
        amount: i128,
        rate_per_second: i128,
    ) {
        sender.require_auth();

        let stream = Stream {
            sender: sender.clone(),
            recipient: recipient.clone(),
            balance: amount,
            rate_per_second,
            active: true,
        };

        env.storage()
            .persistent()
            .set(&DataKey::Stream(stream_id.clone()), &stream);

        // Topics: ("stream", "started", stream_id)
        // Payload: (sender, recipient, amount, rate_per_second)
        env.events().publish(
            (symbol_short!("stream"), symbol_short!("started"), stream_id),
            (sender, recipient, amount, rate_per_second),
        );
    }

    pub fn deposit(env: Env, stream_id: String, from: Address, amount: i128) {
        from.require_auth();
        let key = DataKey::Stream(stream_id.clone());
        let mut stream: Stream = env.storage().persistent().get(&key).expect("missing stream");
        stream.balance += amount;
        env.storage().persistent().set(&key, &stream);

        // Topics: ("deposit", stream_id)
        // Payload: (from, amount, new_balance)
        env.events()
            .publish((symbol_short!("deposit"), stream_id), (from, amount, stream.balance));
    }

    pub fn release(env: Env, stream_id: String, recipient: Address, amount: i128) {
        recipient.require_auth();
        let key = DataKey::Stream(stream_id.clone());
        let mut stream: Stream = env.storage().persistent().get(&key).expect("missing stream");
        if stream.balance < amount {
            panic!("insufficient stream balance");
        }
        stream.balance -= amount;
        env.storage().persistent().set(&key, &stream);

        // Topics: ("release", stream_id)
        // Payload: (recipient, amount, remaining_balance)
        env.events().publish(
            (symbol_short!("release"), stream_id),
            (recipient, amount, stream.balance),
        );
    }

    pub fn cancel_stream(env: Env, stream_id: String, sender: Address) {
        sender.require_auth();
        let key = DataKey::Stream(stream_id.clone());
        let mut stream: Stream = env.storage().persistent().get(&key).expect("missing stream");
        stream.active = false;
        let refunded = stream.balance;
        stream.balance = 0;
        env.storage().persistent().set(&key, &stream);

        // Topics: ("stream", "cancel", stream_id)
        // Payload: (sender, refunded)
        env.events()
            .publish((symbol_short!("stream"), symbol_short!("cancel"), stream_id), (sender, refunded));
    }

    pub fn get_stream(env: Env, stream_id: String) -> Option<Stream> {
        env.storage()
            .persistent()
            .get(&DataKey::Stream(stream_id))
    }
}
