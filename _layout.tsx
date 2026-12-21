import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { CartProvider } from '../context/CartContext';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  return (
    <CartProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="explore" />
        <Stack.Screen name="favorites" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="support" />
        <Stack.Screen name="calculator" />
        <Stack.Screen name="checkout" />
        <Stack.Screen name="my-orders" />
        <Stack.Screen name="order-success" />
        <Stack.Screen name="order-tracking/[id]" />
        <Stack.Screen name="product/[id]" />
        <Stack.Screen name="addresses" />
        <Stack.Screen name="login" />
      </Stack>
    </CartProvider>
  );
}