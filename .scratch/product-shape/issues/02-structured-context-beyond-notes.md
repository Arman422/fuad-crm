# 02: Structured context beyond notes

Type: grilling  
Status: resolved  
Blocked by: None (can start immediately)

## Question

Given **Note** as the escape hatch on **Contact** and **Activity**, does this product shape need any **structured context** fields beyond what we already locked (optional company text, **Next action** what+when)?

If yes: which fields, and why must they be structured now rather than discovered from notes later?

If no: confirm that “context” in the Contact + context + next-action bet means notes (+ activity history), nothing else in this shape.

## Answer

**No additional structured context fields in this product shape.**

- “Context” in the Contact + context + next-action bet means **Notes** on Contact/Activity plus **Activity** history — plus the already-locked optional company text and **Next action**.
- Name/phone remain **Contact** identity, not structured context.
- This is not a forever ban: structured fields (role, source, tags, etc.) may be named later during a later build or after first user feedback. This map does not decide which fields those are.

Confirmed in grilling (Q1 accepted with “specify later while building / after feedback”; shared understanding locked).
