import React, { useEffect, useRef, useState } from "react";
import { View, Text, Dimensions, StyleSheet } from "react-native";
import { BarChart } from "react-native-gifted-charts";
import moment from "moment";
import SelectDropdown from "react-native-select-dropdown";
import Ionicons from "@expo/vector-icons/Ionicons";
import Icon from "@expo/vector-icons/MaterialCommunityIcons";
import { styles } from "../../../Leads/admin/style";

const GroupedBars = ({
  data,
  projectListData,
  chartSelectedProject,
  setChartSelectedProject,
}) => {
  console.log(data, projectListData);

  const scrollViewRef = useRef(null);
  const screenWidth = Dimensions.get("window").width;
  const [selectedProject, setSelectedProject] = useState("All Projects");

  // Default data with more reasonable values
  const defaultBarData = [];

  // Transform API data to format needed by BarChart
  const barData = data ? transformCallLogData(data) : defaultBarData;

  // Fix 3: Calculate a reasonable max value
  const calculateMaxValue = (dataArray) => {
    if (!dataArray || dataArray.length === 0) return 5; // Default sensible value

    const values = dataArray.map((item) => item.value || 0);
    const max = Math.max(...values);

    if (max <= 0) return 5; // If all values are 0, use 5 for scale
    if (max <= 2) return 5; // For very small values, use 5 for better visualization
    if (max <= 5) return 10; // For small values, use 10

    return Math.ceil(max * 1.2); // For larger values, add 20% padding
  };

  const maxValue = calculateMaxValue(barData);

  // Ensure reasonable dimensions based on actual data
  const numDays = Math.max(1, barData.length / 3); // At least 1 day
  const chartWidth = screenWidth - screenWidth / 4;

  // Function to transform call log API data into chart format
  function transformCallLogData(apiData) {
    if (!apiData || Object.keys(apiData).length === 0) {
      return defaultBarData;
    }

    const formattedData = [];
    const sortedDates = Object.keys(apiData).sort();

    sortedDates.forEach((dateStr) => {
      const callData = apiData[dateStr];

      // Skip if the data doesn't contain the expected structure
      if (!callData || typeof callData !== "object") {
        return;
      }

      let formattedDate;
      try {
        formattedDate = moment(dateStr, "YYYY-MM-DD").format("DD MMM");
      } catch (error) {
        formattedDate = dateStr.substring(5); // Use month-day part if parsing fails
      }

      // First bar - Incoming calls
      formattedData.push({
        // value: Math.floor(Math.random() * 10) + 1,
        value: Number(callData.incoming || 0),
        label: formattedDate,
        spacing: 10,
        labelWidth: 45,
        labelTextStyle: { color: "#333", fontSize: 12 },
        frontColor: "#4285F4",
        innerBarSpacing: 15,
      });

      // Second bar - Outgoing calls
      formattedData.push({
        // value: Math.floor(Math.random() * 10) + 1,
        value: Number(callData.outgoing || 0),
        frontColor: "#EA4335",
        innerBarSpacing: 4,
        spacing: 10,
      });

      // Third bar - Missed calls
      formattedData.push({
        // value: Math.floor(Math.random() * 10) + 1,
        value: Number(callData.missed || 0),
        frontColor: "#34A853",
        spacing: 25,
      });
    });

    return formattedData;
  }

  // Skip rendering full chart if there's no actual data to show
  const hasRealData = barData.some((item) => item.value > 0);

  const renderTitle = () => {
    return (
      <View style={localStyles.titleContainer}>
        <Text style={localStyles.titleText}>Weekly Call Activity</Text>

        <View style={localStyles.dropdownContainer}>
          <SelectDropdown
            data={[
              { projectName: "All Projects", projectId: "all" },
              ...projectListData,
            ]}
            onSelect={(selectedItem) => {
              setChartSelectedProject(selectedItem);
            }}
            statusBarTranslucent={true}
            defaultValue={chartSelectedProject}
            renderButton={(selectedItem, isOpened) => (
              <View style={styles.dropdownButtonStyle}>
                <Text style={styles.dropdownButtonTxtStyle}>
                  {(selectedItem && selectedItem?.projectName) ||
                    "Select project"}
                </Text>
                <Icon
                  name={isOpened ? "chevron-up" : "chevron-down"}
                  style={styles.dropdownButtonArrowStyle}
                />
              </View>
            )}
            renderItem={(item, index, isSelected) => (
              <View
                style={{
                  ...styles.dropdownItemStyle,
                  ...(isSelected && { backgroundColor: "#D2D9DF" }),
                }}
              >
                <Text numberOfLines={2} style={styles.dropdownItemTxtStyle}>
                  {item?.projectName}
                </Text>
              </View>
            )}
            showsVerticalScrollIndicator={false}
            dropdownStyle={styles.dropdownMenuStyle}
          />
        </View>

        <View style={localStyles.legendContainer}>
          <View style={localStyles.legendItem}>
            <View
              style={[localStyles.legendDot, { backgroundColor: "#4285F4" }]}
            />
            <Text style={localStyles.legendText}>Incoming</Text>
          </View>
          <View style={localStyles.legendItem}>
            <View
              style={[localStyles.legendDot, { backgroundColor: "#EA4335" }]}
            />
            <Text style={localStyles.legendText}>Outgoing</Text>
          </View>
          <View style={localStyles.legendItem}>
            <View
              style={[localStyles.legendDot, { backgroundColor: "#34A853" }]}
            />
            <Text style={localStyles.legendText}>Missed</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={localStyles.container}>
      {renderTitle()}

      <BarChart
        data={barData}
        barWidth={12}
        scrollToEnd
        spacing={40}
        groupSpacing={50}
        hideRules={false}
        xAxisThickness={1}
        yAxisThickness={1}
        yAxisTextStyle={{ color: "#666" }}
        noOfSections={maxValue <= 5 ? 5 : 4}
        maxValue={maxValue}
        xAxisColor="#666"
        yAxisColor="#666"
        horizontal={false}
        showYAxisIndices={true}
        rulesColor="rgba(0, 0, 0, 0.1)"
        yAxisLabelWidth={30}
        disablePress={true}
        width={chartWidth}
        initialSpacing={15}
        endSpacing={6}
        isAnimated
        xAxisLabelTextStyle={{
          color: "#333",
          fontSize: 16,
          textAlign: "center",
        }}
        barBorderRadius={4}
        barMarginBottom={0} // Keep bars at bottom regardless of value
        showGradient={true}
      />
      {!hasRealData ? (
        <View style={localStyles.emptyStateContainer}>
          <Text style={localStyles.emptyStateText}>
            No call activity data available for this period
          </Text>
        </View>
      ) : null}
    </View>
  );
};

const localStyles = StyleSheet.create({
  container: {
    backgroundColor: "#F8F9FA",
    paddingVertical: 20,
    paddingHorizontal: 10,
    borderRadius: 10,
    minHeight: 350,
    shadowColor: "#F8F9FA",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 10,
    borderWidth: 1,
    borderColor: "#EEE",
  },
  titleContainer: {
    marginBottom: 30,
  },
  titleText: {
    color: "#333",
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
  },
  dropdownContainer: {
    marginTop: 12,
  },
  legendContainer: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-evenly",
    marginTop: 6,
    backgroundColor: "transparent",
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  legendDot: {
    height: 12,
    width: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendText: {
    color: "#555",
    fontSize: 12,
    fontWeight: "bold",
    textAlign: "center",
  },
  emptyStateContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    backgroundColor: "rgba(0,0,0,0.02)",
    borderRadius: 8,
    padding: 20,
  },
  emptyStateText: {
    color: "#666",
    textAlign: "center",
    fontSize: 16,
  },
});

export default GroupedBars;
