# 03: Call-from-CRM in the product shape

Type: grilling  
Status: resolved  
Blocked by: None (can start immediately)

## Question

Is **call-from-CRM + log** (tap to dial and record that a call happened) part of the product shape this map is locking, or explicitly **later**?

Constraints already out of scope: native iOS call-log sync. This ticket is only about in-app call + intentional log (likely as an **Activity**).

Resolve with one of: in shape now / deferred with a one-line reason / needs a prototype to feel the flow.

## Answer

**In shape now.**

- From a **Contact**, the product shape includes starting a phone call and intentionally recording that a call happened as an **Activity** (optional **Note**).
- Not automatic iOS call-log sync (stays out of scope).
- Flow polish belongs to a later build; the concept is locked in this shape.

Confirmed in grilling (Q1 accepted; shared understanding locked).
