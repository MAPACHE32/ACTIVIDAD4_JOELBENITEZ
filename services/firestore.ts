import { collection, addDoc, getDocs, getDoc, doc, updateDoc, serverTimestamp, query, orderBy, deleteDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { Order, OrderItem, Product } from '../types';

const PRODUCTS_COLLECTION = 'products';
const ORDERS_COLLECTION = 'orders';

export async function fetchProducts(): Promise<Product[]> {
  const snapshot = await getDocs(collection(db, PRODUCTS_COLLECTION));
  return snapshot.docs.map(d => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }));
}

export function subscribeProducts(onChange: (products: Product[]) => void) {
  const colRef = collection(db, PRODUCTS_COLLECTION);
  const unsubscribe = onSnapshot(colRef, (snapshot) => {
    const list: Product[] = snapshot.docs.map(d => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }));
    onChange(list);
  });
  return unsubscribe;
}

export async function fetchProduct(productId: string): Promise<Product | null> {
  const ref = doc(db, PRODUCTS_COLLECTION, productId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as Omit<Product, 'id'>) };
}

export async function createOrUpdateProduct(product: Partial<Product> & { id?: string }): Promise<string> {
  if (product.id) {
    const { id, ...rest } = product;
    await updateDoc(doc(db, PRODUCTS_COLLECTION, id), {
      ...rest,
      updatedAt: serverTimestamp(),
    } as any);
    return id;
  }
  const data = {
    name: product.name,
    description: product.description,
    price: Number(product.price ?? 0),
    stock: Number(product.stock ?? 0),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  } as any;
  const docRef = await addDoc(collection(db, PRODUCTS_COLLECTION), data);
  return docRef.id;
}

export async function deleteProduct(productId: string): Promise<void> {
  await deleteDoc(doc(db, PRODUCTS_COLLECTION, productId));
}

export async function seedProductsIfEmpty() {
  const existing = await fetchProducts();
  if (existing.length > 0) return;
  const samples: Omit<Product, 'id'>[] = [
    { name: 'Camiseta', description: 'Camiseta 100% algodón', price: 19.99, stock: 20, imageUrl: 'https://picsum.photos/seed/camiseta/800/600' },
    { name: 'Pantalón', description: 'Pantalón denim', price: 39.99, stock: 15, imageUrl: 'https://picsum.photos/seed/pantalon/800/600' },
    { name: 'Zapatillas', description: 'Zapatillas deportivas', price: 59.99, stock: 10, imageUrl: 'https://www.dexter.com.ar/dw/image/v2/BDTF_PRD/on/demandware.static/-/Sites-365-dabra-catalog/default/dwc772bd01/products/NIDH3158-003/NIDH3158-003-1.JPG?sw=600&sh=600' },
    { name: 'Gorra', description: 'Gorra ajustable', price: 14.99, stock: 25, imageUrl: 'https://picsum.photos/seed/gorra/800/600' },
    { name: 'Sudadera', description: 'Sudadera con capucha', price: 49.99, stock: 12, imageUrl: 'https://picsum.photos/seed/sudadera/800/600' },
  ];
  for (const p of samples) {
    await createOrUpdateProduct(p as any);
  }
}

export async function createOrder(params: { userId: string; items: OrderItem[]; status?: Order['status']; }): Promise<string> {
  const docRef = await addDoc(collection(db, ORDERS_COLLECTION), {
    userId: params.userId,
    items: params.items,
    status: params.status ?? 'pending',
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function fetchOrdersByUser(userId: string): Promise<Order[]> {
  const q = query(collection(db, ORDERS_COLLECTION), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs
    .map(d => ({ id: d.id, ...(d.data() as any) }))
    .filter(o => o.userId === userId)
    .map(o => ({ ...o, createdAt: o.createdAt?.toDate?.() ?? null })) as Order[];
}

export async function testFirestoreConnection(): Promise<{ ok: boolean; error?: string }> {
  try {
    await getDocs(collection(db, PRODUCTS_COLLECTION));
    return { ok: true };
  } catch (e: any) {
    return { ok: false, error: e?.message ?? String(e) };
  }
}

export async function testFirestoreWrite(): Promise<{ ok: boolean; error?: string; id?: string }> {
  try {
    const ref = await addDoc(collection(db, 'diagnostics'), {
      createdAt: serverTimestamp(),
      type: 'write-test',
    });
    return { ok: true, id: ref.id };
  } catch (e: any) {
    return { ok: false, error: e?.message ?? String(e) };
  }
}


