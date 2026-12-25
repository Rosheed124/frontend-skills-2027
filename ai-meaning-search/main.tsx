import { useState, type FormEvent } from "react"; // React tools
import { Button, Field, Note, Page, start } from "../ui"; // Shared design system
import { projects, type Project } from "../ui/projects"; // What we search through
import engine from "onnxruntime-web/ort-wasm-simd-threaded.wasm?url"; // Address of the AI engine, served from our own site
import engineStarter from "onnxruntime-web/ort-wasm-simd-threaded.mjs?url"; // Address of the small file that starts it
import { rank } from "./rank"; // Compares meanings

type Reader = (texts: string[]) => Promise<number[][]>; // Turns texts into lists of numbers that hold their meaning
type Ready = { read: Reader; items: { item: Project; meaning: number[] }[] }; // The model plus the prepared projects
let model: Promise<Ready> | null = null; // Loaded once, then reused

function load(progress: (percent: number) => void): Promise<Ready> { // Gets the AI model ready
  model ??= (async () => { // Only the first call does the work
    const { env, pipeline } = await import("@huggingface/transformers"); // Download the library only when it is needed
    env.backends.onnx.wasm!.wasmPaths = { wasm: engine, mjs: engineStarter }; // Don't depend on another company's server for the engine
    const run = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", { dtype: "q8", progress_callback: (p) => { if (p.status === "progress" && p.file.endsWith(".onnx")) progress(Math.round(p.progress)); } }); // A small language model, about 23 MB
    const read: Reader = async (texts) => (await run(texts, { pooling: "mean", normalize: true })).tolist() as number[][]; // One list of numbers per text
    const meanings = await read(projects.map((p) => `${p.title}. ${p.about}`)); // Read every project once
    return { read, items: projects.map((item, i) => ({ item, meaning: meanings[i]! })) }; // Keep each project with its meaning
  })().catch((e) => { model = null; throw e; }); // Forget a failed load, so it can be tried again
  return model; // Everyone shares the same load
} // End of load

function App() { // The whole page
  const [text, setText] = useState("Which one helps people who cannot see?"); // An example question
  const [busy, setBusy] = useState<string | null>(null); // What we are doing now
  const [problem, setProblem] = useState(""); // Message when something fails
  const [found, setFound] = useState<{ item: Project; score: number }[]>([]); // The results
  const ask = async (e: FormEvent) => { // Runs on Search
    e.preventDefault(); // Don't reload the page
    setProblem(""); setBusy("Getting the AI model ready…"); // Tell people what is happening
    try { // Something may go wrong
      const { read, items } = await load((n) => setBusy(`Downloading the AI model: ${n}%`)); // First search downloads the model
      const [question] = await read([text]); // Turn the question into numbers
      setFound(rank(question!, items)); // Show the closest projects
    } catch { setProblem("The AI model couldn't be loaded. Check your internet connection and try again."); } // A clear way forward
    finally { setBusy(null); } // Finished, whether it worked or not
  }; // End of ask
  return ( // What appears on screen
    <Page title="Search by meaning" lead="Ask about these ten projects in your own words. A small AI model runs inside your browser, so nothing you type is sent away.">
      <form className="row" style={{ alignItems: "center" }} onSubmit={ask}>{/* Enter also searches */}
        <Field label="Your question" value={text} onChange={(e) => setText(e.target.value)} hint="The first search downloads up to 40 MB. Later ones are quick." />{/* Be honest about data use */}
        <Button type="submit" disabled={busy !== null || !text.trim()}>Search</Button>{/* Start */}
      </form>{/* End of the form */}
      {busy && <Note>{busy}</Note>}{/* Progress */}
      {problem && <Note tone="warn">{problem}</Note>}{/* Problem */}
      <ol className="stack">{found.map(({ item, score }) => <li key={item.slug}><a href={`../${item.slug}/index.html`}>{item.title}</a> <span className="hint num">(match {score.toFixed(2)})</span><br />{item.about}</li>)}</ol>{/* Best matches first */}
    </Page> // End of the frame
  ); // End of what appears
} // End of App

start(<App />); // Put it on the page
