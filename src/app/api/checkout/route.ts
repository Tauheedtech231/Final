import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    
  const body = await req.json();

  const productIds: number[] = body.cartItems;
  console.log(productIds)

  // 🧠 You can save productIds to your DB here (for order history, etc.)
  console.log('Received product IDs for checkout:', productIds);

  
 const checkoutUrl = `https://swiftpos.lemonsqueezy.com/buy/bde1c18d-36f3-4450-ad5b-2d4ad31dc3f6?checkout[custom][productIds]=${encodeURIComponent(JSON.stringify(productIds))}`;

  return NextResponse.json({ success: true, checkoutUrl });
}
