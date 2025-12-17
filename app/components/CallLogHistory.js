import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import moment from "moment";

export default function CallLogHistory({ callLogs }) {
  const [showAll, setShowAll] = useState(false);

  const getCallIcon = (type) => {
    switch (type?.toUpperCase()) {
      case "INCOMING":
        return <MaterialIcons name="call-received" size={20} color="#4CAF50" />;
      case "OUTGOING":
        return <MaterialIcons name="call-made" size={20} color="#2196F3" />;
      case "MISSED":
        return <MaterialIcons name="call-missed" size={20} color="#F44336" />;
      default:
        return <MaterialIcons name="call" size={20} color="#9E9E9E" />;
    }
  };

  const formatDuration = (duration) => {
    const durationNum = parseInt(duration) || 0;
    const mins = Math.floor(durationNum / 60);
    const secs = durationNum % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return "Unknown";

    let date;
    if (typeof timestamp === "string") {
      date = moment(timestamp);
    } else {
      date = moment(parseInt(timestamp));
    }

    if (!date.isValid()) {
      return "Unknown";
    }

    return date.format("MMM DD, YYYY hh:mm A");
  };

  const displayLogs = showAll ? callLogs : callLogs?.slice(0, 5);

  return (
    <View style={styles.container}>
      {displayLogs?.map((log, index) => (
        <View key={index} style={styles.logItem}>
          <View style={styles.leftContent}>
            <View style={styles.iconContainer}>{getCallIcon(log.type)}</View>
            <View style={styles.logInfo}>
              <Text style={styles.timeText}>
                {formatTimestamp(log.callStartTime || log.call_start_time)}
              </Text>
              <Text style={styles.typeText}>{log.type || "Unknown"}</Text>
            </View>
          </View>
          <Text style={styles.durationText}>
            {formatDuration(log.duration)}
          </Text>
        </View>
      ))}
      {callLogs?.length > 5 && (
        <TouchableOpacity
          style={styles.seeMoreButton}
          onPress={() => setShowAll(!showAll)}
        >
          <Text style={styles.seeMoreText}>
            {showAll ? "Show Less" : "See More"}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 8,
    marginHorizontal: 16,
    marginVertical: 8,
  },
  logItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#EEEEEE",
    justifyContent: "space-between",
  },
  leftContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconContainer: {
    marginRight: 12,
  },
  logInfo: {
    flex: 1,
  },
  timeText: {
    fontSize: 14,
    color: "#333333",
  },
  typeText: {
    fontSize: 13,
    color: "#666666",
    marginRight: 8,
  },
  durationText: {
    fontSize: 13,
    color: "#666666",
    marginLeft: 16,
    minWidth: 45,
    textAlign: "right",
  },
  detailsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  seeMoreButton: {
    alignItems: "center",
    paddingVertical: 12,
    marginTop: 8,
  },
  seeMoreText: {
    color: "#387ED1",
    fontSize: 14,
    fontWeight: "500",
  },
});
