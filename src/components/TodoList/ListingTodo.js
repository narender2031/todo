import React from 'react';
import { Button, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export const ListingTodo = ({ todo, onToggle, onDelete }) => {
  const status = todo.completed ? 'Completed' : 'Active';
  const toggleLabel = todo.completed ? `Mark ${todo.text} incomplete` : `Mark ${todo.text} complete`;

  return (
    <View
      accessibilityLabel={`${todo.text}. ${status}.`}
      style={[styles.todoListStyle, todo.completed ? styles.completedRow : null]}
      testID={`todo-row-${todo.id}`}
    >
      <TouchableOpacity
        accessibilityLabel={toggleLabel}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: todo.completed }}
        onPress={onToggle}
        style={styles.toggleArea}
        testID={`todo-toggle-${todo.id}`}
      >
        <View style={[styles.checkbox, todo.completed ? styles.checkboxChecked : null]}>
          <Text style={styles.checkboxText}>{todo.completed ? '✓' : ''}</Text>
        </View>
        <View style={styles.textContainer}>
          <Text style={[styles.todoText, todo.completed ? styles.completedText : null]}>{todo.text}</Text>
          <Text style={styles.statusText}>{status}</Text>
        </View>
      </TouchableOpacity>
      <View style={styles.deleteButton}>
        <Button
          accessibilityLabel={`Delete ${todo.text}`}
          color="#b00020"
          onPress={onDelete}
          testID={`todo-delete-${todo.id}`}
          title="Delete"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  todoListStyle: {
    alignItems: 'center',
    backgroundColor: '#eee',
    borderRadius: 4,
    flexDirection: 'row',
    marginBottom: 10,
    padding: 10,
  },
  completedRow: {
    backgroundColor: '#e4f4e4',
  },
  toggleArea: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    minHeight: 44,
  },
  checkbox: {
    alignItems: 'center',
    borderColor: '#555',
    borderRadius: 4,
    borderWidth: 2,
    height: 28,
    justifyContent: 'center',
    marginRight: 10,
    width: 28,
  },
  checkboxChecked: {
    backgroundColor: '#2e7d32',
    borderColor: '#2e7d32',
  },
  checkboxText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  textContainer: {
    flex: 1,
  },
  todoText: {
    fontSize: 16,
  },
  completedText: {
    color: '#555',
    textDecorationLine: 'line-through',
  },
  statusText: {
    color: '#555',
    fontSize: 12,
    marginTop: 2,
  },
  deleteButton: {
    marginLeft: 8,
  },
});
