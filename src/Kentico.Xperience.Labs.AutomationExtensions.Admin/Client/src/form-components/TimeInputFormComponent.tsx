import React, { useMemo, useState } from "react";
import type { FormComponentProps } from "@kentico/xperience-admin-base";
import { useGlobalization } from "@kentico/xperience-admin-base";
import {
  BorderRadius,
  FormEditMode,
  FormItemWrapper,
  Icon,
  Paper,
  PaperElevation,
  TextWithLabel,
} from "@kentico/xperience-admin-components";
import { Time } from "@internationalized/date";
import { useDateFormatter } from "@react-aria/i18n";
import {
  Button,
  DateInput,
  DateSegment,
  Group,
  I18nProvider,
  ListBox,
  ListBoxItem,
  Popover,
  Select,
  TimeField,
} from "react-aria-components";
import "./TimeInputFormComponent.css";

// FormComponentProps.editMode uses admin-base's FormEditMode, which the package does not export.
// Its values match admin-components' FormEditMode, which FormItemWrapper takes.
const toEditMode = (editMode: FormComponentProps<string>["editMode"]) =>
  // typescript-eslint sees no type change, yet without it the enum comparisons and FormItemWrapper fail
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion
  editMode as unknown as FormEditMode | undefined;
export const TimeInputFormComponent = (props: FormComponentProps<string>) => {
  const { uiLocale } = useGlobalization();

  return (
    <I18nProvider locale={uiLocale}>
      <TimeInput {...props} />
    </I18nProvider>
  );
};

const TimeInput = (props: FormComponentProps<string>) => {
  // The field element anchors the popover and hosts its portal, so the list stays inside the
  // administration's dialogs and side panels. State, not a ref: render reads it.
  const [field, setField] = useState<HTMLDivElement | null>(null);
  const triggerRef = useMemo(() => ({ current: field }), [field]);
  const inputId = `time-input-${props.name}`;
  const editMode = toEditMode(props.editMode);
  const disabled = editMode === FormEditMode.Disabled;
  const readOnly = editMode === FormEditMode.ReadOnly;
  const value = useMemo(() => {
    if (!props.value || !/^([01]\d|2[0-3]):[0-5]\d$/.test(props.value)) {
      return null;
    }

    const [hour, minute] = props.value.split(":").map(Number);
    return new Time(hour, minute);
  }, [props.value]);
  const formatter = useDateFormatter({
    hour: "numeric",
    minute: "numeric",
    timeZone: "UTC",
  });
  const options = useMemo(() => {
    const format = (time: Time) =>
      formatter.format(new Date(Date.UTC(2000, 0, 1, time.hour, time.minute)));
    const items = Array.from({ length: 96 }, (_, index) => {
      const time = new Time(Math.floor(index / 4), (index % 4) * 15);
      return { id: time.toString().slice(0, 5), label: format(time) };
    });

    // Keep saved or typed non-quarter-hour values selectable in the dropdown.
    if (value && value.minute % 15 !== 0) {
      items.push({ id: value.toString().slice(0, 5), label: format(value) });
      items.sort((left, right) => left.id.localeCompare(right.id));
    }

    return items;
  }, [formatter, value]);

  return (
    <FormItemWrapper
      id={inputId}
      label={props.label}
      markAsRequired={props.required}
      editMode={editMode}
      labelIcon={props.tooltip ? "xp-i-circle" : undefined}
      labelIconTooltip={props.tooltip}
      invalid={props.invalid}
      validationMessage={props.validationMessage}
      explanationText={props.explanationText}
    >
      {readOnly ? (
        <TextWithLabel value={props.value} />
      ) : (
        <Select
          className="automation-extensions-time-select"
          aria-label={props.label}
          value={value?.toString().slice(0, 5) ?? null}
          onChange={(key) => props.onChange?.(key?.toString() ?? "")}
          isDisabled={disabled}
        >
          <TimeField
            ref={setField}
            id={inputId}
            aria-label={props.label}
            name={props.name}
            value={value}
            onChange={(time) =>
              props.onChange?.(time?.toString().slice(0, 5) ?? "")
            }
            isDisabled={disabled}
            isRequired={props.required}
            isInvalid={props.invalid}
            validationBehavior="aria"
            granularity="minute"
            data-testid={props.name}
          >
            <Group className="automation-extensions-time-input">
              <DateInput className="automation-extensions-time-segments">
                {(segment) => (
                  <DateSegment
                    segment={segment}
                    className="automation-extensions-time-segment"
                  />
                )}
              </DateInput>
              <Button
                className="automation-extensions-time-button"
                aria-label={props.label}
              >
                <Icon name="xp-chevron-down" />
              </Button>
            </Group>
          </TimeField>
          <Popover
            triggerRef={triggerRef}
            // UNSAFE_PortalProvider, the replacement, is not exported by react-aria-components
            // eslint-disable-next-line @typescript-eslint/no-deprecated
            UNSTABLE_portalContainer={field ?? undefined}
            className="automation-extensions-time-popover"
            placement="bottom start"
          >
            <Paper
              elevation={PaperElevation.M}
              borderRadius={BorderRadius.RadiusM}
            >
              <ListBox
                className="automation-extensions-time-options"
                items={options}
                aria-label={props.label}
              >
                {(option) => (
                  <ListBoxItem
                    id={option.id}
                    textValue={option.label}
                    className="automation-extensions-time-option"
                  >
                    {option.label}
                  </ListBoxItem>
                )}
              </ListBox>
            </Paper>
          </Popover>
        </Select>
      )}
    </FormItemWrapper>
  );
};
