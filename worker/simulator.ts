// Static label examples only. Never dial these placeholders or derive a real destination.
export const labelFixture = (n: number) => ({
  x: "02XX XXX XXX",
  ext: ["4827", "0027", "1943", "0548", "5031", "9465", "1032", "8729"][
    (n - 1) % 8
  ],
});
