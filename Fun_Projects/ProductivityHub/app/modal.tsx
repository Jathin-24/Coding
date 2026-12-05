import { View, Text, Button } from "react-native";
import { router } from "expo-router";
import React from "react";

export default function ModalScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text>This is a modal screen.</Text>
      <Button title="Close" onPress={() => router.back()} />
    </View>
  );
}
