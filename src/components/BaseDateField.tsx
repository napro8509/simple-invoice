import React, { useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import DateTimePicker, {
  DateTimePickerAndroid,
} from '@react-native-community/datetimepicker';
import dayjs from 'dayjs';
import { colors } from '@app/constants';
import { DATE_FORMAT, DISPLAY_DATE_FORMAT } from '@app/helpers/format';

interface Props {
  label: string;
  value: string;
  onChange: (dateString: string) => void;
  error?: string;
  touched?: boolean;
  minimumDate?: Date;
}

const toDate = (value: string): Date => {
  const parsed = dayjs(value, DATE_FORMAT, true);
  return parsed.isValid() ? parsed.toDate() : new Date();
};

const toDisplay = (value: string): string => {
  const parsed = dayjs(value, DATE_FORMAT, true);
  return parsed.isValid() ? parsed.format(DISPLAY_DATE_FORMAT) : value;
};

export const BaseDateField: React.FC<Props> = ({
  label,
  value,
  onChange,
  error,
  touched,
  minimumDate,
}) => {
  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const [draftDate, setDraftDate] = useState<Date>(() => toDate(value));
  const showError = Boolean(touched && error);

  const openPicker = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: toDate(value),
        mode: 'date',
        minimumDate,
        onChange: (event, selected) => {
          if (event.type === 'set' && selected) {
            onChange(dayjs(selected).format(DATE_FORMAT));
          }
        },
      });
      return;
    }
    setDraftDate(toDate(value));
    setIsPickerVisible(true);
  };

  const confirmIos = () => {
    onChange(dayjs(draftDate).format(DATE_FORMAT));
    setIsPickerVisible(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        style={[styles.field, showError && styles.fieldError]}
        onPress={openPicker}
        testID={`date-${label}`}
      >
        <Text style={value ? styles.value : styles.placeholder}>
          {value ? toDisplay(value) : DISPLAY_DATE_FORMAT}
        </Text>
      </TouchableOpacity>
      {showError ? <Text style={styles.error}>{error}</Text> : null}

      {Platform.OS === 'ios' ? (
        <Modal
          visible={isPickerVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setIsPickerVisible(false)}
        >
          <Pressable style={styles.backdrop} onPress={() => setIsPickerVisible(false)}>
            <Pressable style={styles.sheet} onPress={() => {}}>
              <View style={styles.sheetHeader}>
                <TouchableOpacity onPress={() => setIsPickerVisible(false)}>
                  <Text style={styles.cancel}>Cancel</Text>
                </TouchableOpacity>
                <Text style={styles.sheetTitle}>{label}</Text>
                <TouchableOpacity onPress={confirmIos} testID="date-done">
                  <Text style={styles.done}>Done</Text>
                </TouchableOpacity>
              </View>
              <DateTimePicker
                value={draftDate}
                mode="date"
                display="spinner"
                minimumDate={minimumDate}
                onChange={(_event, selected) => selected && setDraftDate(selected)}
                style={styles.picker}
              />
            </Pressable>
          </Pressable>
        </Modal>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 6,
  },
  field: {
    height: 46,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  fieldError: {
    borderColor: colors.error,
  },
  value: {
    fontSize: 15,
    color: colors.text,
  },
  placeholder: {
    fontSize: 15,
    color: colors.disabled,
  },
  error: {
    marginTop: 4,
    fontSize: 12,
    color: colors.error,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 24,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sheetTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  cancel: {
    fontSize: 15,
    color: colors.textSecondary,
  },
  done: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primary,
  },
  picker: {
    alignSelf: 'center',
  },
});
