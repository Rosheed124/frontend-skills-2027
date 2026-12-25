import { useEffect, useReducer, useState, type FormEvent } from "react"; // React tools
import { Button, Field, Note, Page, start } from "../ui"; // Shared design system
import { empty, everyonePaid, reducer, type State } from "./ajo"; // The planner's rules

const KEY = "ajo-planner"; // Name used to save on this device
const naira = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }); // Writes ₦10,000

function load(): State { // Reads the saved circle
  try { return { ...empty, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; } // Use saved data when it is healthy
  catch { return empty; } // Start fresh when it is damaged or blocked
} // End of load

function App() { // The whole planner
  const [state, send] = useReducer(reducer, null, load); // Current data, and a way to request changes
  const [name, setName] = useState(""); // Text in the name box
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* Saving is optional */ } }, [state]); // Save after each change
  const { members, amount, paid, round } = state; // Short names for the data
  const pot = amount * members.length; // What the collector receives
  const collector = members[round]; // Whose turn it is
  const done = members.length > 1 && round >= members.length; // Has everyone collected?
  const add = (e: FormEvent) => { e.preventDefault(); send({ type: "add", id: crypto.randomUUID(), name }); setName(""); }; // Add, then clear the box
  return ( // What appears on screen
    <Page title="Ajo savings circle planner" lead="Everyone pays in each round and one person collects the full pot. Plan the order and tick off payments. Your data stays on this device.">
      <form className="row" onSubmit={add}>{/* Pressing Enter also adds */}
        <Field label="Each person pays (₦)" type="number" min={0} value={amount} disabled={round > 0} onChange={(e) => send({ type: "amount", value: Number(e.target.value) })} />{/* Contribution */}
        <Field label="Member's name" value={name} disabled={round > 0} onChange={(e) => setName(e.target.value)} />{/* New person */}
        <Button type="submit" disabled={round > 0 || !name.trim()}>Add member</Button>{/* Adds the person */}
      </form>{/* End of the form */}
      <h2>{done ? "Finished" : collector ? `Round ${round + 1} of ${members.length}` : "Members"}</h2>{/* Where the circle is */}
      {members.length < 2 && <Note>Add at least two members to start.</Note>}{/* First step */}
      {done && <Note>Everyone has collected {naira.format(pot)}.</Note>}{/* The end */}
      {!done && members.length > 1 && collector && <Note>{collector.name} collects {naira.format(pot)} this round.</Note>}{/* Current turn */}
      <ol className="stack">{/* The collecting order */}
        {members.map((m, i) => ( // One row for each member
          <li key={m.id}>{/* The key lets React follow a person when the order changes */}
            <div className="row" style={{ alignItems: "center" }}>{/* Name and controls together */}
              <strong style={{ flex: "1 1 8rem" }}>{m.name}{i < round ? " (collected)" : ""}</strong>{/* Name and result */}
              {!done && members.length > 1 && <label><input type="checkbox" checked={Boolean(paid[m.id])} onChange={() => send({ type: "paid", id: m.id })} /> Paid</label>}{/* Payment tick */}
              {round === 0 && <Button look="quiet" aria-label={`Move ${m.name} up`} disabled={i === 0} onClick={() => send({ type: "move", id: m.id, by: -1 })}>Up</Button>}{/* Earlier turn */}
              {round === 0 && <Button look="quiet" aria-label={`Remove ${m.name}`} onClick={() => send({ type: "remove", id: m.id })}>Remove</Button>}{/* Leave the circle */}
            </div>{/* End of the row */}
          </li> // End of this member
        ))}{/* End of members */}
      </ol>{/* End of the order */}
      {!done && members.length > 1 && <Button disabled={!everyonePaid(state)} onClick={() => send({ type: "next" })}>Give out the pot</Button>}{/* Moves to the next round */}
    </Page> // End of the frame
  ); // End of what appears
} // End of App

start(<App />); // Put it on the page
