import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, fonts, gradients, shadows, spacing, text } from '../constants/theme';
import { Card } from './Card';
import { CheckIcon } from './icons';
import { InterestChip } from './InterestChip';

const years = [
  ['1', '1st'],
  ['2', '2nd'],
  ['3', '3rd'],
  ['4', '4th'],
];

export function TextField({ label, missing, style, ...inputProps }) {
  return (
    <View style={styles.field}>
      <Text style={[text.fieldLabel, missing && styles.missing]}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={missing ? colors.primary : colors.dashed}
        selectionColor={colors.primary}
        style={[styles.input, style]}
        {...inputProps}
      />
    </View>
  );
}

export function YearSelector({ value, onChange, missing }) {
  return (
    <View style={styles.yearField}>
      <Text style={[text.fieldLabel, missing && styles.missing]}>Year</Text>
      <View accessibilityRole="radiogroup" style={styles.segments}>
        {years.map(([year, label]) => {
          const selected = value === year;
          return (
            <Pressable
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              key={year}
              onPress={() => onChange(selected ? '' : year)}
              style={styles.segment}
            >
              {selected ? <LinearGradient {...gradients.primary} style={styles.segmentFill} /> : null}
              <Text style={[styles.segmentLabel, selected && styles.segmentLabelSelected]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function InterestPicker({ interests, selected, onToggle }) {
  return (
    <View style={styles.chips}>
      {interests.map((interest) => (
        <InterestChip
          color={interest.colour}
          key={interest.id}
          label={interest.name}
          onPress={() => onToggle(interest.id)}
          selected={selected.includes(interest.id)}
        />
      ))}
    </View>
  );
}

function CheckRow({ checked, onPress, accessibilityLabel, children }) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked }}
      hitSlop={6}
      onPress={onPress}
      style={styles.checkRow}
    >
      <View style={[styles.box, checked && styles.boxChecked]}>
        {checked ? (
          <>
            <LinearGradient {...gradients.primary} style={StyleSheet.absoluteFill} />
            <View>
              <CheckIcon />
            </View>
          </>
        ) : null}
      </View>
      {children}
    </Pressable>
  );
}

export function ConsentCard({
  adult,
  terms,
  onToggleAdult,
  onToggleTerms,
  missingAdult = false,
  missingTerms = false,
}) {
  return (
    <Card
      style={[
        styles.consent,
        (missingAdult || missingTerms) && styles.consentMissing,
      ]}
      contentStyle={styles.consentContent}
    >
      <CheckRow accessibilityLabel="I am 18 or older" checked={adult} onPress={onToggleAdult}>
        <Text style={styles.checkLabel}>I am 18 or older</Text>
      </CheckRow>
      <CheckRow accessibilityLabel="I accept the Terms and Conditions" checked={terms} onPress={onToggleTerms}>
        <Text style={styles.terms}>
          I accept the <Text style={styles.termsStrong}>Terms & Conditions</Text>
        </Text>
      </CheckRow>
    </Card>
  );
}

const styles = StyleSheet.create({
  field: { gap: 3 },
  input: { ...text.field, height: 23, padding: 0, outlineWidth: 0 },
  missing: { color: colors.primary },
  yearField: { gap: spacing.sm },
  segments: { height: 44, flexDirection: 'row', padding: 4, borderRadius: 16, backgroundColor: colors.chip },
  segment: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  segmentFill: { ...StyleSheet.absoluteFill, borderRadius: 12, boxShadow: shadows.button },
  segmentLabel: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 20, color: colors.muted },
  segmentLabelSelected: { color: colors.white },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  consent: { borderRadius: 20 },
  consentMissing: { borderWidth: 2, borderColor: colors.primary },
  consentContent: { gap: 12 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  box: {
    width: 22,
    height: 22,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.dashed,
    borderRadius: 6,
    backgroundColor: colors.white,
  },
  boxChecked: { borderWidth: 0 },
  checkLabel: { flexShrink: 1, fontFamily: fonts.semiBold, fontSize: 14, lineHeight: 21, color: colors.ink },
  terms: { flexShrink: 1, fontFamily: fonts.termsRegular, fontSize: 14, lineHeight: 21, color: colors.ink },
  termsStrong: { fontFamily: fonts.termsBold, color: colors.maroon },
});
