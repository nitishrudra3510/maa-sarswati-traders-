import { logout } from "./actions";

export function LogoutButton() {
  return (
    <form action={logout}>
      <button type="submit" className="btn btn-ghost-dark">
        Log out
      </button>
    </form>
  );
}
