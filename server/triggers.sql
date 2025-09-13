-- Create table if not exists
CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    customer_name VARCHAR(255) NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL CHECK (status IN ('pending', 'shipped', 'delivered')),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Trigger function to notify on changes
CREATE OR REPLACE FUNCTION notify_orders_change()
RETURNS TRIGGER AS $$
DECLARE
    payload JSON;
BEGIN
    payload = json_build_object(
        'table', TG_TABLE_NAME,
        'operation', TG_OP,
        'id', COALESCE(NEW.id, OLD.id)
    );
    PERFORM pg_notify('orders_changes', payload::text);
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Create triggers for INSERT, UPDATE, DELETE
DROP TRIGGER IF EXISTS orders_insert ON orders;
CREATE TRIGGER orders_insert AFTER INSERT ON orders
FOR EACH ROW EXECUTE FUNCTION notify_orders_change();

DROP TRIGGER IF EXISTS orders_update ON orders;
CREATE TRIGGER orders_update AFTER UPDATE ON orders
FOR EACH ROW EXECUTE FUNCTION notify_orders_change();

DROP TRIGGER IF EXISTS orders_delete ON orders;
CREATE TRIGGER orders_delete AFTER DELETE ON orders
FOR EACH ROW EXECUTE FUNCTION notify_orders_change();

-- Sample data
INSERT INTO orders (customer_name, product_name, status) VALUES ('Alice', 'Laptop', 'pending') ON CONFLICT DO NOTHING;