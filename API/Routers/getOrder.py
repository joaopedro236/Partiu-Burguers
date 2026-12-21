from fastapi import APIRouter
from ..Databases.Conn.release_database import release_database
from ..Databases.Conn.Orders import connect_database_Order, get_pool_Order
router = APIRouter()


@router.get('/getTrips')
def get_trips():
    conn = None
    cursor = None
    try:
        conn, cursor = connect_database_Order()
        cursor.execute('''
            SELECT
                o.id,
                o.name,
                o.description,
                o.image_url,
                o.price,
                o.type,
                o.quantity_of_snacks,
                o.display_order,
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
                                NULLIF(
                                    TRIM(BOTH '{}' FROM o.snacks::TEXT),
                                    ''
                                ),
                                ','
                            )
                        ) WITH ORDINALITY AS snack_order(snack_id, position)
                        INNER JOIN Orders snack
                            ON snack.id = NULLIF(
                                TRIM(snack_order.snack_id),
                                ''
                            )::INTEGER
                    ),
                    '[]'::json
                ) AS snacks
            FROM Orders o
            WHERE o.active = true
            ORDER BY
                CASE LOWER(TRIM(o.type))
                    WHEN 'artesanais' THEN 1
                    WHEN 'tradicionais' THEN 2
                    WHEN 'combos' THEN 3
                    WHEN 'porções' THEN 4
                    WHEN 'bebidas' THEN 5
                    ELSE 6
                END,
                COALESCE(o.display_order, 999999),
                o.id ASC
        ''')

        result = cursor.fetchall()

        return {
            'Status': True,
            'orders': [
                {
                    'id': row[0],
                    'name': row[1],
                    'description': row[2],
                    'image_url': row[3],
                    'price': row[4],
                    'type': row[5],
                    'quantity_of_snacks': row[6],
                    'display_order': row[7],
                    'snacks': row[8]
                }
                for row in result
            ]
        }
    except Exception as e:
        return {'Status': False, 'Error': str(e)}
    finally:
        if conn is not None:
            release_database(conn, cursor, get_pool_Order())