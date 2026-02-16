import { neon } from "@neondatabase/serverless";
import { NextResponse } from "next/server";
import { auth } from "@/auth";

// Ensure DATABASE_URL is defined
if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL environment variable is not set.");
}

const sql = neon(process.env.DATABASE_URL!);

// Helper function to check admin authentication
async function checkAdminAuth(): Promise<NextResponse | null> {
    const session = await auth();
    
    if (!session || !session.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    if (session.user.role !== "admin") {
        return NextResponse.json({ error: "Forbidden - Admin access required" }, { status: 403 });
    }
    
    return null;
}

// GET all invoices with customer information
export async function GET() {
    const authCheck = await checkAdminAuth();
    if (authCheck) return authCheck;
    
    try {
        const invoices = await sql`
            SELECT 
                i.*,
                c.name as customer_name,
                c.email as customer_email
            FROM invoices i
            JOIN customers c ON i.customer_id = c.id
            ORDER BY i.created_at DESC;
        `;
        return NextResponse.json(invoices || []);
    } catch (error) {
        console.error("Error fetching invoices:", error);
        return NextResponse.json(
            { error: "Failed to fetch invoices", details: error instanceof Error ? error.message : String(error) }, 
            { status: 500 }
        );
    }
}

// POST - Create new invoice
export async function POST(request: Request) {
    const authCheck = await checkAdminAuth();
    if (authCheck) return authCheck;
    
    try {
        const body = await request.json();
        const { customer_id, invoice_number, amount, status, issue_date, due_date, description } = body;

        // Validate required fields
        if (!customer_id || !invoice_number || !amount || !issue_date || !due_date) {
            return NextResponse.json(
                { error: "customer_id, invoice_number, amount, issue_date, and due_date are required" }, 
                { status: 400 }
            );
        }

        // Validate amount is a number
        const parsedAmount = parseFloat(amount);
        if (isNaN(parsedAmount) || parsedAmount < 0) {
            return NextResponse.json(
                { error: "Amount must be a positive number" }, 
                { status: 400 }
            );
        }

        // Validate status
        const validStatuses = ['pending', 'paid', 'overdue', 'cancelled'];
        const invoiceStatus = status || 'pending';
        if (!validStatuses.includes(invoiceStatus)) {
            return NextResponse.json(
                { error: "Invalid status. Must be one of: pending, paid, overdue, cancelled" }, 
                { status: 400 }
            );
        }

        // Check if customer exists
        const customerExists = await sql`
            SELECT id FROM customers WHERE id = ${customer_id};
        `;

        if (!customerExists || customerExists.length === 0) {
            return NextResponse.json(
                { error: "Customer not found" }, 
                { status: 404 }
            );
        }

        const newInvoice = await sql`
            INSERT INTO invoices (
                customer_id, 
                invoice_number, 
                amount, 
                status, 
                issue_date, 
                due_date, 
                description
            )
            VALUES (
                ${customer_id}, 
                ${invoice_number.trim()}, 
                ${parsedAmount}, 
                ${invoiceStatus}, 
                ${issue_date}, 
                ${due_date}, 
                ${description || null}
            )
            RETURNING *;
        `;

        if (!newInvoice || newInvoice.length === 0) {
            return NextResponse.json(
                { error: "Failed to create invoice" }, 
                { status: 500 }
            );
        }

        return NextResponse.json(newInvoice[0], { status: 201 });
    } catch (error) {
        console.error("Error creating invoice:", error);
        
        // Handle unique constraint violations
        if (error instanceof Error && error.message.includes('unique')) {
            return NextResponse.json(
                { error: "An invoice with this invoice number already exists" }, 
                { status: 409 }
            );
        }

        // Handle foreign key constraint violations
        if (error instanceof Error && error.message.includes('foreign key')) {
            return NextResponse.json(
                { error: "Invalid customer_id" }, 
                { status: 400 }
            );
        }
        
        return NextResponse.json(
            { error: "Failed to create invoice", details: error instanceof Error ? error.message : String(error) }, 
            { status: 500 }
        );
    }
}

// PUT - Update existing invoice
export async function PUT(request: Request) {
    const authCheck = await checkAdminAuth();
    if (authCheck) return authCheck;
    
    try {
        const body = await request.json();
        const { id, customer_id, invoice_number, amount, status, issue_date, due_date, description } = body;

        if (!id) {
            return NextResponse.json(
                { error: "Invoice ID is required" }, 
                { status: 400 }
            );
        }

        // Build dynamic update query
        const updates: string[] = [];
        const values: any[] = [];

        if (customer_id !== undefined) {
            // Check if customer exists
            const customerExists = await sql`
                SELECT id FROM customers WHERE id = ${customer_id};
            `;
            if (!customerExists || customerExists.length === 0) {
                return NextResponse.json(
                    { error: "Customer not found" }, 
                    { status: 404 }
                );
            }
            updates.push(`customer_id = ${customer_id}`);
        }

        if (invoice_number !== undefined) {
            updates.push(`invoice_number = ${invoice_number.trim()}`);
        }

        if (amount !== undefined) {
            const parsedAmount = parseFloat(amount);
            if (isNaN(parsedAmount) || parsedAmount < 0) {
                return NextResponse.json(
                    { error: "Amount must be a positive number" }, 
                    { status: 400 }
                );
            }
            updates.push(`amount = ${parsedAmount}`);
        }

        if (status !== undefined) {
            const validStatuses = ['pending', 'paid', 'overdue', 'cancelled'];
            if (!validStatuses.includes(status)) {
                return NextResponse.json(
                    { error: "Invalid status. Must be one of: pending, paid, overdue, cancelled" }, 
                    { status: 400 }
                );
            }
            updates.push(`status = ${status}`);
        }

        if (issue_date !== undefined) {
            updates.push(`issue_date = ${issue_date}`);
        }

        if (due_date !== undefined) {
            updates.push(`due_date = ${due_date}`);
        }

        if (description !== undefined) {
            updates.push(`description = ${description || null}`);
        }

        updates.push(`updated_at = CURRENT_TIMESTAMP`);

        const updatedInvoice = await sql`
            UPDATE invoices
            SET 
                customer_id = ${customer_id || sql`customer_id`},
                invoice_number = ${invoice_number ? invoice_number.trim() : sql`invoice_number`},
                amount = ${amount ? parseFloat(amount) : sql`amount`},
                status = ${status || sql`status`},
                issue_date = ${issue_date || sql`issue_date`},
                due_date = ${due_date || sql`due_date`},
                description = ${description !== undefined ? description : sql`description`},
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ${id}
            RETURNING *;
        `;

        if (!updatedInvoice || updatedInvoice.length === 0) {
            return NextResponse.json(
                { error: "Invoice not found" }, 
                { status: 404 }
            );
        }

        return NextResponse.json(updatedInvoice[0]);
    } catch (error) {
        console.error("Error updating invoice:", error);

        if (error instanceof Error && error.message.includes('unique')) {
            return NextResponse.json(
                { error: "An invoice with this invoice number already exists" }, 
                { status: 409 }
            );
        }
        
        return NextResponse.json(
            { error: "Failed to update invoice", details: error instanceof Error ? error.message : String(error) }, 
            { status: 500 }
        );
    }
}

// DELETE - Delete an invoice
export async function DELETE(request: Request) {
    const authCheck = await checkAdminAuth();
    if (authCheck) return authCheck;
    
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get("id");

        if (!id) {
            return NextResponse.json(
                { error: "Invoice ID is required" }, 
                { status: 400 }
            );
        }

        const deletedInvoice = await sql`
            DELETE FROM invoices
            WHERE id = ${id}
            RETURNING *;
        `;

        if (!deletedInvoice || deletedInvoice.length === 0) {
            return NextResponse.json(
                { error: "Invoice not found" }, 
                { status: 404 }
            );
        }

        return NextResponse.json({ message: "Invoice deleted successfully", invoice: deletedInvoice[0] });
    } catch (error) {
        console.error("Error deleting invoice:", error);
        return NextResponse.json(
            { error: "Failed to delete invoice", details: error instanceof Error ? error.message : String(error) }, 
            { status: 500 }
        );
    }
}
