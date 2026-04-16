/**
 * strale-x402-starter
 *
 * Minimal example: discover and call Strale capabilities via x402.
 * Free-tier capabilities work without payment — useful for testing.
 */

const API = "https://api.strale.io";

async function main() {
  // Step 1: Discover x402 endpoints
  console.log("Discovering x402 endpoints...\n");
  const discovery = await fetch(`${API}/.well-known/x402.json`);
  const manifest = await discovery.json();

  console.log(`x402 enabled: ${manifest.x402}`);
  console.log(`Network: ${manifest.network}`);
  console.log(`Endpoints: ${manifest.endpoints?.length ?? "unknown"}\n`);

  // Step 2: Call a free-tier capability (no payment needed)
  console.log("Calling iban-validate (free tier, no payment)...\n");

  const result = await fetch(`${API}/x402/iban-validate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ iban: "DE89370400440532013000" }),
  });

  if (result.status === 200) {
    const data = await result.json();
    console.log("Result:", JSON.stringify(data.output, null, 2));
    console.log(`\nQuality: SQS ${data.quality?.score ?? "n/a"}`);
    console.log(`Latency: ${data.latency_ms}ms`);
  } else if (result.status === 402) {
    // Paid capability — show payment details
    const payment = await result.json();
    console.log("Payment required:");
    console.log(`  Price: ${payment.price} USDC`);
    console.log(`  Network: ${payment.network}`);
    console.log(`  Wallet: ${payment.wallet}`);
    console.log("\nTo complete: sign a payment transaction and include");
    console.log("the proof in the X-PAYMENT header on your next request.");
  } else {
    console.log(`Unexpected status: ${result.status}`);
    console.log(await result.text());
  }
}

main().catch(console.error);
