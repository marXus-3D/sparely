import { useUser } from "@/context/UserContext";

export default function ExampleComponent() {
  const { user, setUser } = useUser();

  const updateUser = () => {
    setUser({ name: "Jane Doe", email: "jane@example.com", uid: "12345" });
  };

  return (
    <div>
      <p>Name: {user.name}</p>
      <p>Email: {user.email}</p>
      <button onClick={updateUser}>Update User</button>
    </div>
  );
}
