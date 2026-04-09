import { useLogStream } from "./hooks/useLogStream";
import ConnectionPanel from "./components/ConnectionPanel";
import LogViewer from "./components/LogViewer";

function App() {
  const { entries, status, errorMsg, run, stop, clear } = useLogStream();

  return (
    <div className="flex flex-col h-screen bg-zinc-950">
      <ConnectionPanel
        status={status}
        errorMsg={errorMsg}
        onRun={run}
        onStop={stop}
        onClear={clear}
      />
      <LogViewer entries={entries} />
    </div>
  );
}

export default App;
