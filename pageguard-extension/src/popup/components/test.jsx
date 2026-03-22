function Card({ children }) {
  return <div>{children}</div>;
}

function App() {
  return (
    <div>
      <Card>
        <h1>Hello</h1>
        <p>World</p>
      </Card>
    </div>
  );
}
