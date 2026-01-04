export default function AdminHome() {
  return (
    <div style={{ padding: 40 }}>
      <h1>Admin Dashboard</h1>

      <p>Admin tools:</p>

      <ul>
        <li>
          <a href="/admin/assign-drivers">
            Assign Drivers to Bookings
          </a>
        </li>
      </ul>
    </div>
  );
}
