import React from 'react';
import { Button, StyleSheet, Text, TextInput, View } from 'react-native';

const TodoForm = ({ value, error, onChangeText, onSubmit }) => (
  <View style={styles.todoFormStyle}>
    <Text style={styles.label}>New todo</Text>
    <TextInput
      accessibilityLabel="New todo text"
      autoCorrect={false}
      blurOnSubmit={false}
      onChangeText={onChangeText}
      onSubmitEditing={onSubmit}
      placeholder="What needs to be done?"
      returnKeyType="done"
      style={[styles.input, error ? styles.inputError : null]}
      testID="todo-input"
      value={value}
    />
    {error ? (
      <Text accessibilityLiveRegion="polite" style={styles.errorText} testID="todo-validation-error">
        {error}
      </Text>
    ) : null}
    <View style={styles.buttonContainer}>
      <Button
        accessibilityLabel="Add todo"
        onPress={onSubmit}
        testID="todo-add-button"
        title="Add Todo"
      />
    </View>
  </View>
);

const styles = StyleSheet.create({
  todoFormStyle: {
    width: '100%',
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    width: '100%',
    borderColor: '#888',
    borderWidth: 1,
    borderRadius: 4,
    fontSize: 16,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  inputError: {
    borderColor: '#b00020',
  },
  errorText: {
    color: '#b00020',
    marginTop: 6,
  },
  buttonContainer: {
    marginTop: 12,
  },
});

export default TodoForm;
