export default function About() {
  return (
    <main className="about">
      <p className="about-kicker">Lang Explorer</p>
      <h1>See what a program is doing underneath the source.</h1>
      <p className="about-lead">
        Lang Explorer is a place to write a small program, run it, and watch the pieces that
        actually carry it out: the compiled class, the instructions, the stack, and the heap.
      </p>

      <section>
        <h2>What you can do</h2>
        <ul>
          <li>Open a class from a file tree and edit it in the codespace.</li>
          <li>Compile it and read the diagnostics in a terminal panel.</li>
          <li>Run it and see the program output, the exit code, and how long it took.</li>
          <li>Inspect the class file, its bytecode, each thread’s stack, the shared heap, and an exception as it unwinds frames.</li>
        </ul>
      </section>

      <section>
        <h2>Languages</h2>
        <p>
          Java is the language you can run today, at <a href="/java">/java</a>. Python, C++, C#, Go, and Rust
          each have a path and will open in this same workspace when they are ready.
        </p>
      </section>

      <section>
        <h2>What a run is allowed to show</h2>
        <p>
          A result describes the program you submitted. It does not describe the server that hosted the run,
          its files, or its other processes.
        </p>
      </section>
    </main>
  );
}
