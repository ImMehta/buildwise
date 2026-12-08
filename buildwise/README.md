# Buildwise

Mobile web app for the homeowner side of Buildwise: price a construction or interior job from a city rate card, compare three full-scope bids, and hold mobilisation in a milestone wallet.

This is the first slice of the product. SMS codes, contractor KYC, and a licensed payment partner are not connected yet.

## Run

```bash
cd buildwise
npm install
npm run dev
```

Open [http://127.0.0.1:43123](http://127.0.0.1:43123).

Sign in with any 10-digit Indian mobile number. The one-time code is **482916** until SMS is connected. It is shown on the sign-in screen.

Try pincode `560001` and `1200` sq. ft. for a Bengaluru interior. The estimate is ₹1,950 per sq. ft. on the Standard tier.

```bash
npm test
npm run build
```

Projects stay in this browser, under the mobile number you used.
