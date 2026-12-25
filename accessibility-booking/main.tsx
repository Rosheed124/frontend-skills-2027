import { useRef, useState, type FormEvent } from "react"; // React tools
import { Button, Field, Page, start } from "../ui"; // Shared design system
import { Combo } from "./combo"; // Accessible suggestions box

const rooms = ["Law Library room", "Main Library room 1", "Main Library room 2", "Quiet room", "Group room"]; // Example rooms
type Errors = { name?: string; room?: string; date?: string }; // One message per input
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }; // Local date as YYYY-MM-DD

function App() { // The whole form
  const [name, setName] = useState(""); // Person's name
  const [room, setRoom] = useState(""); // Chosen room
  const [date, setDate] = useState(""); // Chosen date
  const [errors, setErrors] = useState<Errors>({}); // Current problems
  const form = useRef<HTMLFormElement>(null); // The form itself
  const box = useRef<HTMLDialogElement>(null); // The confirmation window
  const [round, setRound] = useState(0); // Goes up to reset the room box
  const send = (e: FormEvent) => { // Runs on Check booking
    e.preventDefault(); // Don't reload the page
    const wrong: Errors = {}; // Start with no problems
    if (!name.trim()) wrong.name = "Enter your name."; // Name is needed
    if (!room) wrong.room = "Choose a room from the list."; // Room must be a real one
    if (!date || date < today()) wrong.date = "Choose today or a later date."; // No past dates
    setErrors(wrong); // Show the messages
    if (Object.keys(wrong).length === 0) box.current?.showModal(); // The browser's own dialog traps focus and closes on Escape
    else requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()); // Take people to the first problem
  }; // End of send
  const finish = () => { box.current?.close(); setName(""); setRoom(""); setDate(""); setRound((n) => n + 1); }; // Close and clear
  return ( // What appears on screen
    <Page title="Book a study room" lead="A practice booking form that works with a mouse, a keyboard or a screen reader. No real room is booked.">
      <form ref={form} className="stack" style={{ maxWidth: "30rem" }} onSubmit={send} noValidate>{/* We write clearer messages than the browser */}
        <Field label="Your name" autoComplete="name" value={name} error={errors.name} onChange={(e) => setName(e.target.value)} />{/* Name */}
        <Combo key={round} label="Room" options={rooms} value={room} onPick={setRoom} error={errors.room} />{/* Room */}
        <Field label="Date" type="date" min={today()} value={date} error={errors.date} onChange={(e) => setDate(e.target.value)} />{/* Date */}
        <div><Button type="submit">Check booking</Button></div>{/* Next step */}
      </form>{/* End of the form */}
      <h2>Using only a keyboard</h2>{/* Section title */}
      <p>Tab moves between inputs. In Room, the up and down arrows move through the list, Enter chooses and Escape closes it.</p>{/* Help */}
      <dialog ref={box} aria-labelledby="sure" className="card" style={{ color: "var(--ink)", maxWidth: "26rem" }}>{/* Confirmation window */}
        <h2 id="sure" style={{ marginTop: 0 }}>Is this right?</h2>{/* Its name */}
        <p>{name}, {room}, {date}</p>{/* What will be booked */}
        <div className="row"><Button onClick={finish}>Yes, finish</Button><Button look="quiet" onClick={() => box.current?.close()}>Go back</Button></div>{/* Two choices; focus returns to the form */}
      </dialog>{/* End of the window */}
    </Page> // End of the frame
  ); // End of what appears
} // End of App

start(<App />); // Put it on the page
