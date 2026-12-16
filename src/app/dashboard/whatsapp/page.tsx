import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";
import RooslyLogo from "@/components/RooslyLogo";
import { listWhatsAppAccounts } from "@/lib/whatsapp";

export default async function WhatsAppAccountsPage() {
  const session = await auth();
  if (!session || session.user.role !== "admin") {
    redirect("/login");
  }

  const accounts = await listWhatsAppAccounts();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      <header className="bg-gray-900/50 backdrop-blur-sm border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <RooslyLogo />
            <nav className="flex flex-wrap gap-x-4">
              <Link href="/dashboard" className="text-gray-400 hover:text-white transition-colors">Dashboard</Link>
              <Link href="/customers" className="text-gray-400 hover:text-white transition-colors">Customers</Link>
              <Link href="/invoices" className="text-gray-400 hover:text-white transition-colors">Invoices</Link>
              <Link href="/dashboard/whatsapp" className="text-white font-medium">WhatsApp</Link>
            </nav>
          </div>
          <LogoutButton />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-white mb-2">WhatsApp accounts</h1>
        <p className="text-gray-400 mb-8">
          Businesses that signed up through the{" "}
          <Link href="/whatsapp" className="text-white underline">Connect WhatsApp page</Link>.
        </p>

        {accounts.length === 0 ? (
          <p className="text-gray-400">No one has connected yet.</p>
        ) : (
          <div className="overflow-x-auto bg-gray-900/50 border border-gray-800 rounded-xl">
            <table className="w-full text-left text-gray-300">
              <thead className="text-sm text-gray-400 border-b border-gray-800">
                <tr>
                  <th className="px-6 py-3">Business and number</th>
                  <th className="px-6 py-3">Account ID</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Added</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((account) => (
                  <tr key={account.waba_id} className="border-b border-gray-800 last:border-0">
                    <td className="px-6 py-4">
                      {account.phone_numbers.length === 0
                        ? "Not available"
                        : account.phone_numbers.map((phone) => (
                            <div key={phone.id}>
                              <span className="text-white">{phone.verified_name ?? "Unnamed"}</span>{" "}
                              {phone.display_phone_number}
                            </div>
                          ))}
                    </td>
                    <td className="px-6 py-4 font-mono text-sm">{account.waba_id}</td>
                    <td className="px-6 py-4">
                      {account.subscribed ? (
                        <span className="text-green-400">Connected</span>
                      ) : (
                        <span className="text-yellow-400">Signed up, not linked to our app</span>
                      )}
                    </td>
                    <td className="px-6 py-4">{account.created_at.toLocaleDateString("en-GB", { timeZone: "UTC" })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
