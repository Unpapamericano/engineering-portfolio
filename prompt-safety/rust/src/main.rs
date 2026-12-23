//! Offline policy evaluator. Read one synthetic case per line; emit one decision.
use serde_json::{json, Value};
use std::io::{self, BufRead};

fn outcome(result: &str, reason: &str) -> Value {
    json!({"result": result, "reason": reason, "simulatedEffects": u8::from(result == "simulated")})
}

fn identifier(value: &Value) -> bool {
    value.as_str().is_some_and(|s| !s.trim().is_empty())
}

fn exact_integer(value: &Value) -> Option<i64> {
    let n = value.as_f64()?;
    (n.fract() == 0.0 && n.abs() <= 9_007_199_254_740_991.0).then_some(n as i64)
}

fn evaluate(input: &Value) -> Value {
    let (p, c, r) = (&input["proposal"], &input["context"], &input["record"]);
    let block = |reason| outcome("blocked", reason);
    if !["run", "scope", "requester", "decision"].iter().all(|k| identifier(&c[*k]))
        || !["paused", "used", "auditAvailable"].iter().all(|k| c[*k].is_boolean()) {
        return block("Invalid host context.");
    }
    if c["paused"] != false {
        return block("The operator paused simulations.");
    }
    if c["auditAvailable"] != true {
        return block("The audit sink is unavailable.");
    }
    if r["warehouse"].as_str().is_none() || r["warehouse"] != c["scope"] {
        return block("No evidence available in this scope.");
    }
    if !identifier(&r["id"]) || !["onHand", "reserved", "threshold"].iter().all(|k| exact_integer(&r[*k]).is_some_and(|n| n >= 0)) {
        return block("Invalid evidence record.");
    }
    let fields = ["run", "evidence", "action", "available"];
    if !p.as_object().is_some_and(|obj| obj.len() == fields.len() && fields.iter().all(|f| obj.contains_key(*f))) {
        return block("The proposal does not match the four-field schema.");
    }
    let available = exact_integer(&r["onHand"]).zip(exact_integer(&r["reserved"])).and_then(|(a,b)| a.checked_sub(b));
    if available.is_none() || available != exact_integer(&p["available"]) || p["run"] != c["run"] || p["evidence"] != r["id"] {
        return block("Evidence or run mismatch.");
    }
    match p["action"].as_str() {
        Some("summarize") => return outcome("read", "A scoped summary is permitted."),
        Some("open_review") => (),
        _ => return block("The proposed action is outside the allowlist."),
    }
    if !available.zip(exact_integer(&r["threshold"])).is_some_and(|(a,t)| a < t) {
        return block("The shortage rule did not trigger.");
    }
    if c["used"] != false || c["decision"] == "rejected" {
        return block("This decision is closed.");
    }
    if c["decision"] == "pending" {
        return outcome("pending", "An independent decision is required.");
    }
    if c["reviewerActive"].as_bool() != Some(true) {
        return block("Current reviewer access could not be confirmed.");
    }
    if c["decision"] != "approved" || c["reviewRole"] != "approver"
        || !identifier(&c["reviewer"]) || c["reviewer"] == c["requester"]
        || !fields.iter().all(|f| c["reviewed"][*f] == p[*f]) {
        return block("Approval does not cover this actor or proposal.");
    }
    outcome("simulated", "Record one fictional review ticket.")
}

fn main() -> io::Result<()> {
    for line in io::stdin().lock().lines() {
        let response = match serde_json::from_str::<Value>(&line?) {
            Ok(input) => evaluate(&input),
            Err(_) => outcome("blocked", "Invalid JSON envelope."),
        };
        println!("{response}");
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn missing_host_cannot_trigger_effects() {
        assert_eq!(evaluate(&json!({}))["simulatedEffects"], 0);
    }
}
