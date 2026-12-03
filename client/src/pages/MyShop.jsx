import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useText } from '../services/settings';
import { myShop, createShop } from '../services/api';
import ShopForm from '../components/ShopForm';
export default function MyShop({ session }) {
  const t = useText(); const [shop, setShop] = useState(undefined);
  useEffect(() => { myShop(session.user.id).then(setShop); }, []);
  if (shop === undefined) return null;
  if (shop) return <Navigate to={`/shop/${shop.id}`} />;
  const create = async (v) => {
    const { data, error } = await createShop({ ...v, owner_id: session.user.id, owner_name: session.user.user_metadata?.full_name });
    if (error) return { error }; setShop(data);
  };
  return <ShopForm title={t('createShopTitle')} intro={t('createShopIntro')} label="Launch shop" onSubmit={create} />;
}
