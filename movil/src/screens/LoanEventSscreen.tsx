import { useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, FlatList, StyleSheet } from "react-native";
import { Picker } from "@react-native-picker/picker";

import { listLoansApi } from "../api/loans.api";
import { listLoanEventsApi, createLoanEventApi } from "../api/loanEvents.api";

import type { Loan } from "../types/loan";
import type { LoanEvent } from "../types/loanEvent";
import { toArray } from "../types/drf";

const EVENT_TYPES = ["CREATED", "RETURNED", "RENEWED", "OVERDUE_MARKED", "LOST_MARKED"];

export default function LoanEventsScreen() {
  const [events, setEvents] = useState<LoanEvent[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);

  const [selectedLoanId, setSelectedLoanId] = useState<number | null>(null);
  const [selectedEventType, setSelectedEventType] = useState<string>(EVENT_TYPES[0]);

  const [note, setNote] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const loadAll = async (): Promise<void> => {
    try {
      setErrorMessage("");

      const [eventsData, loansData] = await Promise.all([
        listLoanEventsApi(),
        listLoansApi(),
      ]);

      const eventsList = toArray(eventsData);
      const loansList = toArray(loansData);

      setEvents(eventsList);
      setLoans(loansList);

      if (selectedLoanId === null && loansList.length) {
        setSelectedLoanId(loansList[0].id);
      }
    } catch {
      setErrorMessage("No se pudo cargar info. ¿Token? ¿baseURL? ¿backend encendido?");
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const createEvent = async (): Promise<void> => {
    try {
      setErrorMessage("");

      if (selectedLoanId === null) return setErrorMessage("Seleccione un préstamo");
      if (!selectedEventType) return setErrorMessage("Seleccione un tipo de evento");

      const created = await createLoanEventApi({
        loan_id: selectedLoanId,
        event_type: selectedEventType,
        source: "MOBILE",
        note: note.trim() || undefined,
      });

      setEvents((prev) => [created, ...prev]);
      setNote("");
    } catch {
      setErrorMessage("No se pudo crear el evento de préstamo.");
    }
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={events}
        keyExtractor={(item) => item.id}
        style={styles.list}
        ListHeaderComponent={
          <View>
            <Text style={styles.title}>Eventos de Préstamo</Text>
            {!!errorMessage && <Text style={styles.error}>{errorMessage}</Text>}

            <Text style={styles.label}>Préstamo (Select 1)</Text>
            <View style={styles.pickerWrap}>
              <Picker
                selectedValue={selectedLoanId ?? ""}
                onValueChange={(value) => setSelectedLoanId(Number(value))}
                dropdownIconColor="#58a6ff"
                style={styles.picker}
              >
                {loans.map((l) => (
                  <Picker.Item key={l.id} label={`#${l.id} — ${l.reader_name}`} value={l.id} />
                ))}
              </Picker>
            </View>

            <Text style={styles.label}>Tipo de evento (Select 2)</Text>
            <View style={styles.pickerWrap}>
              <Picker
                selectedValue={selectedEventType}
                onValueChange={(value) => setSelectedEventType(String(value))}
                dropdownIconColor="#58a6ff"
                style={styles.picker}
              >
                {EVENT_TYPES.map((et) => (
                  <Picker.Item key={et} label={et} value={et} />
                ))}
              </Picker>
            </View>

            <Text style={styles.label}>Nota (opcional)</Text>
            <TextInput
              placeholder="Comentario del evento"
              placeholderTextColor="#8b949e"
              value={note}
              onChangeText={setNote}
              style={styles.input}
            />

            <Pressable onPress={createEvent} style={[styles.btn, { marginBottom: 12 }]}>
              <Text style={styles.btnText}>Crear evento</Text>
            </Pressable>

            <Pressable onPress={loadAll} style={[styles.btn, { marginBottom: 12 }]}>
              <Text style={styles.btnText}>Refrescar</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 10 }}>
              <Text style={styles.rowText} numberOfLines={1}>
                Préstamo ID: {item.loan_id} — {item.event_type}
              </Text>
              {!!item.note && (
                <Text style={styles.rowSub} numberOfLines={1}>
                  {item.note}
                </Text>
              )}
              {!!item.created_at && (
                <Text style={styles.rowSub} numberOfLines={1}>
                  {item.created_at}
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

  pickerWrap: {
    backgroundColor: "#161b22",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#30363d",
    marginBottom: 10,
    overflow: "hidden",
  },
  picker: { color: "#c9d1d9" },

  input: {
    backgroundColor: "#161b22",
    color: "#c9d1d9",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#30363d",
  },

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