
// import { NextRequest, NextResponse } from 'next/server'

// export async function POST(req: NextRequest) {
//   try {
//     const body = await req.json()

//     console.log('Incoming payment webhook body:', body)

//     // ✅ Validate required fields
//     if (
//       body.meta?.event_name !== 'order_created' ||
//       !body.data?.attributes?.status ||
//       !body.data?.attributes?.user_email
//     ) {
//       return NextResponse.json({ message: 'Invalid payload' }, { status: 400 })
//     }

//     const {
//       order_number,
//       user_email,
//       user_name,
//       total,
//       currency,
//       status,
//     } = body.data.attributes

//     // ✅ You can now save this to your DB
//     console.log('Order Info:', { order_number, user_email, user_name, total, currency, status })

//     return NextResponse.json({ success: true }, { status: 200 })
//   } catch (error) {
//     console.error('Webhook error:', error)
//     return NextResponse.json({ message: 'Server error' }, { status: 500 })
//   }
// }
// File: /app/api/webhook/payment-success/route.ts

// import { NextRequest, NextResponse } from 'next/server';
// import supabase from '@/lib/supabaseClient';

// export async function POST(req: NextRequest) {
//   try {
//     const body = await req.json();
//     console.log('Incoming payment webhook body:', body);

//     const event = body?.meta?.event_name;
//     if (event !== 'order_created') {
//       return NextResponse.json({ message: 'Not an order_created event' }, { status: 200 });
//     }

//     const orderData = body?.data?.attributes;
//     const orderIdFromLemon = parseInt(body?.data?.id);
//     const orderNumber = orderData?.order_number;
//     const customerName = orderData?.user_name;
//     const status = orderData?.status || 'paid';
//     const subtotal = orderData?.subtotal;
//     const total = orderData?.total;
//     const tax = orderData?.tax;

//     const firstOrderItem = orderData?.first_order_item;
//     const productId = firstOrderItem?.product_id;
//     const quantity = firstOrderItem?.quantity;
//     const price = firstOrderItem?.price;

//     if (!productId || !quantity || !orderNumber) {
//       return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
//     }

//     // 1. Create order
//     const { data: orderInsert, error: orderInsertError } = await supabase
//       .from('orders')
//       .insert({
//         id: orderIdFromLemon,
//         total,
//         subtotal,
//         tax,
//         status,
//         customer_name: customerName,
//       });

//     if (orderInsertError) {
//       console.error('Order insert error:', orderInsertError);
//       return NextResponse.json({ error: 'Failed to insert order' }, { status: 500 });
//     }

//     // 2. Create order_item
//     const { error: orderItemError } = await supabase
//       .from('order_items')
//       .insert({
//         order_id: orderIdFromLemon,
//         product_id: productId,
//         quantity,
//         price,
//       });

//     if (orderItemError) {
//       console.error('Order item insert error:', orderItemError);
//       return NextResponse.json({ error: 'Failed to insert order item' }, { status: 500 });
//     }

//     // 3. Get current quantity from inventory
//     const { data: inventoryData, error: inventoryError } = await supabase
//       .from('inventory')
//       .select('quantity')
//       .eq('product_id', productId)
//       .single();

//     if (inventoryError || !inventoryData) {
//       console.error('Inventory fetch error:', inventoryError);
//       return NextResponse.json({ error: 'Inventory not found' }, { status: 404 });
//     }

//     const currentQty = parseFloat(inventoryData.quantity);
//     const newQty = currentQty - quantity;

//     // 4. Update inventory
//     const { error: inventoryUpdateError } = await supabase
//       .from('inventory')
//       .update({ quantity: newQty })
//       .eq('product_id', productId);

//     if (inventoryUpdateError) {
//       console.error('Inventory update error:', inventoryUpdateError);
//       return NextResponse.json({ error: 'Failed to update inventory' }, { status: 500 });
//     }

//     // 5. Log in inventory_logs
//     await supabase.from('inventory_logs').insert({
//       product_id: productId,
//       change_type: 'decrease',
//       quantity_changed: quantity,
//       reason: 'Order completed',
//     });

//     // 6. Log in inventory_transactions
//     await supabase.from('inventory_transactions').insert({
//       product_id: productId,
//       quantity_changed: quantity,
//       change_type: 'decrease',
//       source_type: 'sale',
//       sale_id: null,
//     });

//     return NextResponse.json({ success: true });
//   } catch (err) {
//     console.error('Webhook error:', err);
//     return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
//   }
// }
// import { NextRequest, NextResponse } from 'next/server'
// import supabase from '@/lib/supabaseClient'

// export async function POST(req: NextRequest) {
//   try {
//     const body = await req.json()
//     console.log('Incoming payment webhook body:', body)

//     const event = body?.meta?.event_name
//     if (event !== 'order_created') {
//       return NextResponse.json({ message: 'Not an order_created event' }, { status: 200 })
//     }

//     const orderData = body?.data?.attributes
//     const orderIdFromLemon = parseInt(body?.data?.id)
//     const orderNumber = orderData?.order_number
//     const customerName = orderData?.user_name
//     const status = orderData?.status || 'paid'
//     const subtotal = orderData?.subtotal
//     const total = orderData?.total
//     const tax = orderData?.tax

//     const firstOrderItem = orderData?.first_order_item
//     const productId = parseInt(orderData?.custom_data?.product_id)

// if (!productId) {
//   console.error('Missing custom product_id in custom_data')
//   return NextResponse.json({ error: 'Missing custom product_id' }, { status: 400 })
// }

//     const quantity = parseInt(firstOrderItem?.quantity)
//     const price = parseFloat(firstOrderItem?.price)

//     if (!productId || !quantity || !orderNumber || !price) {
//       console.error('Missing required fields:', { productId, quantity, orderNumber, price })
//       return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
//     }

//     // --- Check if order already exists ---
//     const { data: existingOrder } = await supabase
//       .from('orders')
//       .select('id')
//       .eq('id', orderIdFromLemon)
//       .maybeSingle()

//     if (existingOrder) {
//       console.log('Order already exists, skipping insert.')
//       return NextResponse.json({ message: 'Order already processed' }, { status: 200 })
//     }

//     // --- 1. Create order ---
//     const { error: orderInsertError } = await supabase.from('orders').insert({
//       id: orderIdFromLemon,
//       total,
//       subtotal,
//       tax,
//       status,
//       customer_name: customerName,
//     })

//     if (orderInsertError) {
//       console.error('Order insert error:', orderInsertError)
//       return NextResponse.json({ error: 'Failed to insert order' }, { status: 500 })
//     }

//     // --- 2. Create order_item ---
//     const { error: orderItemError } = await supabase.from('order_items').insert({
//       order_id: orderIdFromLemon,
//       product_id: productId,
//       quantity,
//       price,
//     })

//     if (orderItemError) {
//       console.error('Order item insert error:', orderItemError)
//       return NextResponse.json({ error: 'Failed to insert order item' }, { status: 500 })
//     }

//     // --- 3. Fetch inventory ---
//     const { data: inventoryData, error: inventoryError } = await supabase
//       .from('inventory')
//       .select('quantity')
//       .eq('product_id', productId)
//       .single()

//     if (inventoryError || !inventoryData) {
//       console.error('Inventory fetch error:', inventoryError)
//       return NextResponse.json({ error: 'Inventory not found' }, { status: 404 })
//     }

//     const currentQty = parseFloat(inventoryData.quantity)
//     const newQty = Math.max(0, currentQty - quantity)

//     // --- 4. Update inventory ---
//     const { error: inventoryUpdateError } = await supabase
//       .from('inventory')
//       .update({ quantity: newQty })
//       .eq('product_id', productId)

//     if (inventoryUpdateError) {
//       console.error('Inventory update error:', inventoryUpdateError)
//       return NextResponse.json({ error: 'Failed to update inventory' }, { status: 500 })
//     }

//     // --- 5. Insert inventory log ---
//     const { error: logError } = await supabase.from('inventory_logs').insert({
//       product_id: productId,
//       change_type: 'decrease',
//       quantity_changed: quantity,
//       reason: 'Order completed',
//     })

//     if (logError) {
//       console.error('Inventory log insert error:', logError)
//       // Not returning early — logs are secondary
//     }

//     // --- 6. Insert inventory transaction ---
//     const { error: transactionError } = await supabase.from('inventory_transactions').insert({
//       product_id: productId,
//       quantity_changed: quantity,
//       change_type: 'decrease',
//       source_type: 'sale',
//       sale_id: null, // Add real sale_id if needed
//     })

//     if (transactionError) {
//       console.error('Inventory transaction insert error:', transactionError)
//       // Not returning early — logs are secondary
//     }

//     return NextResponse.json({ success: true })
//   } catch (err) {
//     console.error('Webhook error:', err)
//     return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
//   }
// }
import { NextRequest, NextResponse } from 'next/server'
import supabase from '@/lib/supabaseClient'

export async function POST(req: NextRequest) {
    console.log("the webhook")
  try {
    const body = await req.json()
    console.log('Incoming payment webhook body:', body)

    const event = body?.meta?.event_name
    if (event !== 'order_created') {
      return NextResponse.json({ message: 'Not an order_created event' }, { status: 200 })
    }

    const orderData = body?.data?.attributes
    const orderIdFromLemon = parseInt(body?.data?.id)
    const orderNumber = orderData?.order_number
    const customerName = orderData?.user_name
    const status = orderData?.status || 'paid'
    const subtotal = orderData?.subtotal
    const total = orderData?.total
    const tax = orderData?.tax

    // 🟡 Parse productIds from custom_data
    let productIds: number[] = []
    try {
      const raw = orderData?.custom_data?.productIds
      productIds = typeof raw === 'string' ? JSON.parse(raw) : []
    } catch (err) {
      console.error('Failed to parse productIds from custom_data:', err)
    }

    if (!Array.isArray(productIds) || productIds.length === 0) {
      console.error('Missing or invalid custom productIds in custom_data')
      return NextResponse.json({ error: 'Missing or invalid productIds' }, { status: 400 })
    }

    // --- Check if order already exists ---
    const { data: existingOrder } = await supabase
      .from('orders')
      .select('id')
      .eq('id', orderIdFromLemon)
      .maybeSingle()

    if (existingOrder) {
      console.log('Order already exists, skipping insert.')
      return NextResponse.json({ message: 'Order already processed' }, { status: 200 })
    }

    // --- 1. Create order ---
    const { error: orderInsertError } = await supabase.from('orders').insert({
      id: orderIdFromLemon,
      total,
      subtotal,
      tax,
      status,
      customer_name: customerName,
    })

    if (orderInsertError) {
      console.error('Order insert error:', orderInsertError)
      return NextResponse.json({ error: 'Failed to insert order' }, { status: 500 })
    }

    // 🔁 Process each product in the array
    for (const productId of productIds) {
      const quantity = 1 // adjust if you want variable quantity
      const price = subtotal / productIds.length // assume even split

      // --- 2. Create order_item ---
      const { error: orderItemError } = await supabase.from('order_items').insert({
        order_id: orderIdFromLemon,
        product_id: productId,
        quantity,
        price,
      })

      if (orderItemError) {
        console.error(`Order item insert error for product ${productId}:`, orderItemError)
        continue // continue to next item
      }

      // --- 3. Fetch inventory ---
      const { data: inventoryData, error: inventoryError } = await supabase
        .from('inventory')
        .select('quantity')
        .eq('product_id', productId)
        .single()

      if (inventoryError || !inventoryData) {
        console.error(`Inventory fetch error for product ${productId}:`, inventoryError)
        continue
      }

      const currentQty = parseFloat(inventoryData.quantity)
      const newQty = Math.max(0, currentQty - quantity)

      // --- 4. Update inventory ---
      const { error: inventoryUpdateError } = await supabase
        .from('inventory')
        .update({ quantity: newQty })
        .eq('product_id', productId)

      if (inventoryUpdateError) {
        console.error(`Inventory update error for product ${productId}:`, inventoryUpdateError)
        continue
      }

      // --- 5. Insert inventory log ---
      const { error: logError } = await supabase.from('inventory_logs').insert({
        product_id: productId,
        change_type: 'decrease',
        quantity_changed: quantity,
        reason: 'Order completed',
      })

      if (logError) {
        console.error(`Inventory log insert error for product ${productId}:`, logError)
      }

      // --- 6. Insert inventory transaction ---
      const { error: transactionError } = await supabase.from('inventory_transactions').insert({
        product_id: productId,
        quantity_changed: quantity,
        change_type: 'decrease',
        source_type: 'sale',
        sale_id: null,
      })

      if (transactionError) {
        console.error(`Inventory transaction insert error for product ${productId}:`, transactionError)
      }
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Webhook error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

