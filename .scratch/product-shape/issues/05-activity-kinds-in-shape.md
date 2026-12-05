# 05: Activity kinds in the product shape

Type: grilling  
Status: resolved  
Blocked by: 03

## Question

Now that call-from-CRM logs a call as an **Activity**, does this product shape need **named Activity kinds** (call, visit, message, …), or is unlabeled / free-form history enough until a later build or user feedback?

If named kinds: which set is in shape, and is kind required on every Activity?

## Answer

**Optional user-set label — not a fixed kind enum.**

- An **Activity** may carry a short **label** the user sets (open vocabulary). Call / visit / message are known examples and may be suggested; users can use other labels.
- Label is **optional**: an Activity can be just a time (+ optional **Note**) with no label.
- Call-from-CRM may prefill “call”; the user can change or clear it.

Confirmed in grilling (Q1 overturned toward user-set labels; Q2 + Q3 accepted; shared understanding locked).
