"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";
import RooslyLogo from "@/components/RooslyLogo";

interface Customer {
    id: string;
    name: string;
    email: string;
}

interface Invoice {
    id: string;
    customer_id: string;
    customer_name: string;
    customer_email: string;
    invoice_number: string;
    amount: string;
    status: 'pending' | 'paid' | 'overdue' | 'cancelled';
    issue_date: string;
    due_date: string;
    description: string | null;
    created_at: string;
    updated_at: string;
}

interface FormState {
    id: string;
    customer_id: string;
    invoice_number: string;
    amount: string;
    status: 'pending' | 'paid' | 'overdue' | 'cancelled';
    issue_date: string;
    due_date: string;
    description: string;
}

export default function InvoicesPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [form, setForm] = useState<FormState>({
        id: "",
        customer_id: "",
        invoice_number: "",
        amount: "",
        status: "pending",
        issue_date: new Date().toISOString().split('T')[0],
        due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        description: ""
    });
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [filterStatus, setFilterStatus] = useState<string>("all");

    // Redirect if not authenticated
    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        }
    }, [status, router]);

    // Fetch invoices
    useEffect(() => {
        const fetchInvoices = async () => {
            try {
                setIsLoading(true);
                setError(null);
                const res = await fetch("/api/invoices");
                
                if (!res.ok) {
                    if (res.status === 401 || res.status === 403) {
                        router.push("/login");
                        return;
                    }
                    throw new Error('Failed to fetch invoices');
                }
                
                const data = await res.json();
                setInvoices(Array.isArray(data) ? data : []);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'An error occurred');
                console.error('Error fetching invoices:', err);
            } finally {
                setIsLoading(false);
            }
        };
        
        if (status === "authenticated") {
            fetchInvoices();
        }
    }, [status, router]);

    // Fetch customers for dropdown
    useEffect(() => {
        const fetchCustomers = async () => {
            try {
                const res = await fetch("/api/customers");
                
                if (!res.ok) {
                    throw new Error('Failed to fetch customers');
                }
                
                const data = await res.json();
                setCustomers(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error('Error fetching customers:', err);
            }
        };
        
        if (status === "authenticated") {
            fetchCustomers();
        }
    }, [status]);

    const handleSubmit = useCallback(async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        
        if (!form.customer_id || !form.invoice_number.trim() || !form.amount || !form.issue_date || !form.due_date) {
            setError('Customer, invoice number, amount, issue date, and due date are required');
            return;
        }

        setIsSubmitting(true);
        setError(null);
        
        try {
            const method = form.id ? "PUT" : "POST";
            const response = await fetch("/api/invoices", {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `Failed to ${form.id ? 'update' : 'create'} invoice`);
            }

            const updatedInvoice = await response.json();

            // Fetch customer name to update the invoice in the list
            const customer = customers.find(c => c.id === updatedInvoice.customer_id);
            const enrichedInvoice = {
                ...updatedInvoice,
                customer_name: customer?.name || '',
                customer_email: customer?.email || ''
            };

            setInvoices((prev) => {
                if (method === "POST") {
                    return [enrichedInvoice, ...prev];
                } else {
                    return prev.map((inv) => (inv.id === enrichedInvoice.id ? enrichedInvoice : inv));
                }
            });

            setForm({
                id: "",
                customer_id: "",
                invoice_number: "",
                amount: "",
                status: "pending",
                issue_date: new Date().toISOString().split('T')[0],
                due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                description: ""
            });
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setIsSubmitting(false);
        }
    }, [form, customers]);

    const handleEdit = useCallback((invoice: Invoice) => {
        setForm({
            id: invoice.id,
            customer_id: invoice.customer_id,
            invoice_number: invoice.invoice_number,
            amount: invoice.amount,
            status: invoice.status,
            issue_date: invoice.issue_date,
            due_date: invoice.due_date,
            description: invoice.description || ""
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);

    const handleDelete = useCallback(async (id: string) => {
        if (!confirm("Are you sure you want to delete this invoice?")) return;

        try {
            const response = await fetch(`/api/invoices?id=${id}`, {
                method: "DELETE",
            });

            if (!response.ok) {
                throw new Error('Failed to delete invoice');
            }

            setInvoices((prev) => prev.filter((inv) => inv.id !== id));
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        }
    }, []);

    const handleCancel = useCallback(() => {
        setForm({
            id: "",
            customer_id: "",
            invoice_number: "",
            amount: "",
            status: "pending",
            issue_date: new Date().toISOString().split('T')[0],
            due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            description: ""
        });
        setError(null);
    }, []);

    const filteredInvoices = filterStatus === "all" 
        ? invoices 
        : invoices.filter(inv => inv.status === filterStatus);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'paid': return 'bg-green-500/10 text-green-400 border-green-500/20';
            case 'pending': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
            case 'overdue': return 'bg-red-500/10 text-red-400 border-red-500/20';
            case 'cancelled': return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
            default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
        }
    };

    const formatCurrency = (amount: string) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(parseFloat(amount));
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    // Calculate statistics
    const stats = {
        total: invoices.length,
        pending: invoices.filter(inv => inv.status === 'pending').length,
        paid: invoices.filter(inv => inv.status === 'paid').length,
        overdue: invoices.filter(inv => inv.status === 'overdue').length,
        totalAmount: invoices.reduce((sum, inv) => sum + parseFloat(inv.amount), 0),
        paidAmount: invoices.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + parseFloat(inv.amount), 0)
    };

    if (status === "loading" || isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black flex items-center justify-center">
                <div className="text-white text-xl">Loading...</div>
            </div>
        );
    }

    if (!session || session.user.role !== "admin") {
        return null;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black">
            {/* Header */}
            <header className="bg-black/40 backdrop-blur-lg border-b border-gray-800/50 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-6">
                            <RooslyLogo />
                            <nav className="hidden md:flex items-center space-x-1">
                                <Link 
                                    href="/dashboard"
                                    className="px-4 py-2 text-gray-400 hover:text-white hover:bg-gray-800/50 rounded-lg transition-all"
                                >
                                    Dashboard
                                </Link>
                                <Link 
                                    href="/customers"
                                    className="px-4 py-2 text-gray-400 hover:text-white hover:bg-gray-800/50 rounded-lg transition-all"
                                >
                                    Customers
                                </Link>
                                <Link 
                                    href="/invoices"
                                    className="px-4 py-2 text-white font-medium bg-[#FF033E]/10 rounded-lg"
                                >
                                    Invoices
                                </Link>
                            </nav>
                        </div>
                        <div className="flex items-center space-x-4">
                            <div className="hidden sm:block text-right">
                                <p className="text-xs text-gray-500">Logged in as</p>
                                <p className="text-sm text-white font-medium">{session.user.email}</p>
                            </div>
                            <LogoutButton />
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Page Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-white mb-2">Invoices</h1>
                    <p className="text-gray-400">Manage your customer invoices</p>
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <div className="bg-gradient-to-br from-gray-900 to-gray-900/50 border border-gray-800/50 rounded-xl p-6">
                        <div className="text-gray-400 text-sm mb-2">Total Invoices</div>
                        <div className="text-2xl font-bold text-white">{stats.total}</div>
                    </div>
                    <div className="bg-gradient-to-br from-gray-900 to-gray-900/50 border border-gray-800/50 rounded-xl p-6">
                        <div className="text-gray-400 text-sm mb-2">Pending</div>
                        <div className="text-2xl font-bold text-yellow-400">{stats.pending}</div>
                    </div>
                    <div className="bg-gradient-to-br from-gray-900 to-gray-900/50 border border-gray-800/50 rounded-xl p-6">
                        <div className="text-gray-400 text-sm mb-2">Paid</div>
                        <div className="text-2xl font-bold text-green-400">{stats.paid}</div>
                    </div>
                    <div className="bg-gradient-to-br from-gray-900 to-gray-900/50 border border-gray-800/50 rounded-xl p-6">
                        <div className="text-gray-400 text-sm mb-2">Total Revenue</div>
                        <div className="text-2xl font-bold text-white">{formatCurrency(stats.paidAmount.toString())}</div>
                    </div>
                </div>

                {/* Form */}
                <div className="bg-gradient-to-br from-gray-900 to-gray-900/50 border border-gray-800/50 rounded-xl p-6 mb-8">
                    <h2 className="text-xl font-bold text-white mb-6">
                        {form.id ? "Edit Invoice" : "Create New Invoice"}
                    </h2>
                    {error && (
                        <div className="mb-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
                            {error}
                        </div>
                    )}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Customer *
                                </label>
                                <select
                                    value={form.customer_id}
                                    onChange={(e) => setForm({ ...form, customer_id: e.target.value })}
                                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#FF033E] focus:border-transparent"
                                    required
                                >
                                    <option value="">Select a customer</option>
                                    {customers.map((customer) => (
                                        <option key={customer.id} value={customer.id}>
                                            {customer.name} ({customer.email})
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Invoice Number *
                                </label>
                                <input
                                    type="text"
                                    placeholder="INV-001"
                                    value={form.invoice_number}
                                    onChange={(e) => setForm({ ...form, invoice_number: e.target.value })}
                                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#FF033E] focus:border-transparent"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Amount *
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    placeholder="0.00"
                                    value={form.amount}
                                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#FF033E] focus:border-transparent"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Status
                                </label>
                                <select
                                    value={form.status}
                                    onChange={(e) => setForm({ ...form, status: e.target.value as any })}
                                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#FF033E] focus:border-transparent"
                                >
                                    <option value="pending">Pending</option>
                                    <option value="paid">Paid</option>
                                    <option value="overdue">Overdue</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Issue Date *
                                </label>
                                <input
                                    type="date"
                                    value={form.issue_date}
                                    onChange={(e) => setForm({ ...form, issue_date: e.target.value })}
                                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#FF033E] focus:border-transparent"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">
                                    Due Date *
                                </label>
                                <input
                                    type="date"
                                    value={form.due_date}
                                    onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#FF033E] focus:border-transparent"
                                    required
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Description
                            </label>
                            <textarea
                                placeholder="Invoice description..."
                                value={form.description}
                                onChange={(e) => setForm({ ...form, description: e.target.value })}
                                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#FF033E] focus:border-transparent"
                                rows={3}
                            />
                        </div>
                        <div className="flex gap-3">
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="px-6 py-2 bg-[#FF033E] hover:bg-[#FF033E]/90 text-white font-medium rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isSubmitting ? "Saving..." : form.id ? "Update Invoice" : "Create Invoice"}
                            </button>
                            {form.id && (
                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    className="px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white font-medium rounded-lg transition-all"
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                {/* Filter */}
                <div className="mb-6 flex items-center space-x-2">
                    <button
                        onClick={() => setFilterStatus("all")}
                        className={`px-4 py-2 rounded-lg font-medium transition-all ${
                            filterStatus === "all"
                                ? "bg-[#FF033E] text-white"
                                : "bg-gray-800 text-gray-400 hover:text-white"
                        }`}
                    >
                        All ({stats.total})
                    </button>
                    <button
                        onClick={() => setFilterStatus("pending")}
                        className={`px-4 py-2 rounded-lg font-medium transition-all ${
                            filterStatus === "pending"
                                ? "bg-yellow-500 text-white"
                                : "bg-gray-800 text-gray-400 hover:text-white"
                        }`}
                    >
                        Pending ({stats.pending})
                    </button>
                    <button
                        onClick={() => setFilterStatus("paid")}
                        className={`px-4 py-2 rounded-lg font-medium transition-all ${
                            filterStatus === "paid"
                                ? "bg-green-500 text-white"
                                : "bg-gray-800 text-gray-400 hover:text-white"
                        }`}
                    >
                        Paid ({stats.paid})
                    </button>
                    <button
                        onClick={() => setFilterStatus("overdue")}
                        className={`px-4 py-2 rounded-lg font-medium transition-all ${
                            filterStatus === "overdue"
                                ? "bg-red-500 text-white"
                                : "bg-gray-800 text-gray-400 hover:text-white"
                        }`}
                    >
                        Overdue ({stats.overdue})
                    </button>
                </div>

                {/* Invoices List */}
                <div className="bg-gradient-to-br from-gray-900 to-gray-900/50 border border-gray-800/50 rounded-xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-800/50 border-b border-gray-700">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                                        Invoice #
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                                        Customer
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                                        Amount
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                                        Issue Date
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                                        Due Date
                                    </th>
                                    <th className="px-6 py-4 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-800">
                                {filteredInvoices.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                                            No invoices found
                                        </td>
                                    </tr>
                                ) : (
                                    filteredInvoices.map((invoice) => (
                                        <tr key={invoice.id} className="hover:bg-gray-800/30 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                                                {invoice.invoice_number}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-white">{invoice.customer_name}</div>
                                                <div className="text-xs text-gray-500">{invoice.customer_email}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-white">
                                                {formatCurrency(invoice.amount)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(invoice.status)}`}>
                                                    {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                                                {formatDate(invoice.issue_date)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                                                {formatDate(invoice.due_date)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button
                                                    onClick={() => handleEdit(invoice)}
                                                    className="text-[#FF033E] hover:text-[#FF033E]/80 mr-4 transition-colors"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(invoice.id)}
                                                    className="text-red-400 hover:text-red-300 transition-colors"
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
}
