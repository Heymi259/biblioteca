import { useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, FlatList, StyleSheet } from "react-native";
import { Picker } from "@react-native-picker/picker";

import { listReadersApi, createReaderApi } from "../api/readers.api";
import type { Reader } from "../types/reader";
import { toArray } from "../types/drf";

const MEMBERSHIP_TYPES = ["STANDARD", "PREMIUM", "STUDENT"];

function normalizeText(input: string): string {
  return input.trim();
}

export default function ReadersScreen() {
  const [items, setItems] = useState<Reader[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [membershipType, setMembershipType] = useState(MEMBERSHIP_TYPES[0]);
  const [errorMessage, setErrorMessage] = useState("");

  const load = async (): Promise<void> => {
    try {
      setErrorMessage("");
      const data = await listReadersApi();
      setItems(toArray(data));
    } catch {
      setErrorMessage("No se pudo cargar lectores. ¿Login? ¿Token? ¿backend encendido?");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createItem = async (): Promise<void> => {
    try {
      setErrorMessage("");

      const cleanName = normalizeText(name);
      const cleanEmail = normalizeText(email);

      if (!cleanName || !cleanEmail) {
        return setErrorMessage("Nombre y correo son requeridos");
      }

      const created = await createReaderApi({
        name: cleanName,
        email: cleanEmail,
        membership_type: membershipType,
      });

      setItems((prev) => [created, ...prev]);
      setName("");
      setEmail("");
    } catch {
      setErrorMessage("No se pudo crear el lector.");
    }
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        style={styles.list}
        ListHeaderComponent={
          <View>
            <Text style={styles.title}>Lectores</Text>
            {!!errorMessage && <Text style={styles.error}>{errorMessage}</Text>}

            <Text style={styles.label}>Nombre</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Ana Torres"
              placeholderTextColor="#8b949e"
              style={styles.input}
            />

            <Text style={styles.label}>Correo</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="ana@example.com"
              placeholderTextColor="#8b949e"
              style={styles.input}
              autoCapitalize="none"
            />

            <Text style={styles.label}>Tipo de membresía</Text>
            <View style={styles.pickerWrap}>
              <Picker
                selectedValue={membershipType}
                onValueChange={(value) => setMembershipType(String(value))}
                dropdownIconColor="#58a6ff"
                style={styles.picker}
              >
                {MEMBERSHIP_TYPES.map((m) => (
                  <Picker.Item key={m} label={m} value={m} />
                ))}
              </Picker>
            </View>

            <Pressable onPress={createItem} style={styles.btn}>
              <Text style={styles.btnText}>Crear</Text>
            </Pressable>

            <Pressable onPress={load} style={[styles.btn, { marginBottom: 12 }]}>
              <Text style={styles.btnText}>Refrescar</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 10 }}>
              <Text style={styles.rowText} numberOfLines={1}>
                {item.name}
              </Text>
              {!!item.email && (
                <Text style={styles.rowSub} numberOfLines={1}>
                  {item.email} — {item.membership_type}
                </Text>
              )}
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0d1117", padding: 16 },
  title: { color: "#58a6ff", fontSize: 22, fontWeight: "800", marginBottom: 10 },
  error: { color: "#ff7b72", marginBottom: 10 },
  label: { color: "#8b949e", marginBottom: 6, marginTop: 6 },
  input: {
    backgroundColor: "#161b22",
    color: "#c9d1d9",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#30363d",
  },
  pickerWrap: {
    backgroundColor: "#161b22",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#30363d",
    marginBottom: 10,
    overflow: "hidden",
  },
  picker: { color: "#c9d1d9" },
  btn: { backgroundColor: "#21262d", borderColor: "#58a6ff", borderWidth: 1, padding: 12, borderRadius: 8 },
  btnText: { color: "#58a6ff", textAlign: "center", fontWeight: "700" },
  list: { flex: 1 },
  row: {
    backgroundColor: "#161b22",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#30363d",
  },
  rowText: { color: "#c9d1d9", fontWeight: "800" },
  rowSub: { color: "#8b949e", marginTop: 2 },
});