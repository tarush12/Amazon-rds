import { useEffect, useState } from "react";
import axios from "axios";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";

function App() {
  const [health, setHealth] = useState(null);
  const [history, setHistory] = useState([]);

  const fetchData = async () => {
    const healthRes = await axios.get(
      "http://localhost:5000/health"
    );

    const historyRes = await axios.get(
      "http://localhost:5000/history"
    );

    setHealth(healthRes.data);

    setHistory(
      historyRes.data.reverse().map((item) => ({
        cpu: item.cpu_usage,
      }))
    );
  };

  useEffect(() => {
    fetchData();

    const interval = setInterval(fetchData, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ padding: "30px" }}>
      <h1>Server Health Dashboard</h1>

      {health && (
        <>
          <h2>CPU Usage: {health.cpu}%</h2>
          <h2>Memory Usage: {health.memory}%</h2>
          <h2>Uptime: {health.uptime}</h2>
        </>
      )}

      <h2>CPU History</h2>

      <LineChart
        width={700}
        height={300}
        data={history}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="cpu" />
        <YAxis />
        <Tooltip />
        <Line
          type="monotone"
          dataKey="cpu"
        />
      </LineChart>
    </div>
  );
}

export default App;