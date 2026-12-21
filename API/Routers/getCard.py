
from fastapi import APIRouter
from ..Databases.Conn.release_database import release_database
from ..Databases.Conn.Orders import connect_database_Order, get_pool_Order
from ..Schemas.cartRequest import CartRequest

router = APIRouter()


@router.post('/getCart')
def get_cart(data: CartRequest):
    conn = None
    cursor = None

    try:
        conn, cursor = connect_database_Order()
        ids = data.ids

        if not ids:
            return {'Status': True, 'orders': []}

        placeholders = ', '.join('%s' for _ in ids)

        query = """
            SELECT
                o.id,
                o.name,
                o.price,
                o.image_url,
                o.quantity_of_snacks,
                COALESCE(
                    (
                        SELECT json_agg(
                            json_build_object(
                                'id', snack.id,
                                'name', snack.name,
                                'description', snack.description,
                                'image_url', snack.image_url,
                                'type', snack.type
                            )
                            ORDER BY snack_order.position
                        )
                        FROM unnest(
                            string_to_array(
                                NULLIF(TRIM(BOTH '{}' FROM o.snacks::TEXT), ''),
                                ','
                            )
                        ) WITH ORDINALITY AS snack_order(snack_id, position)
                        INNER JOIN Orders snack
                            ON snack.id = NULLIF(
                                TRIM(snack_order.snack_id), ''
                            )::INTEGER
                    ),
                    '[]'::json
                ) AS snacks
            FROM Orders o
            WHERE o.id IN (""" + placeholders + ")"

        cursor.execute(query, tuple(ids))
        result = cursor.fetchall()

        return {
            'Status': True,
            'orders': [
                {
                    'id': row[0],
                    'name': row[1],
                    'price': row[2],
                    'image_url': row[3],
                    'quantity_of_snacks': row[4],
                    'snacks': row[5]
                }
                for row in result
            ]
        }

    except Exception as e:
        return {'Status': False, 'Error': str(e)}

    finally:
        if conn is not None:
            release_database(conn, cursor, get_pool_Order())
