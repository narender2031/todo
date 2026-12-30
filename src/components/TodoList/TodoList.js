import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { ListingTodo } from './ListingTodo';

const TodoList = ({ todos, onToggleTodo, onDeleteTodo }) => {
  const todoItems = Array.isArray(todos) ? todos : [];

  return (
    <View style={styles.container}>
      <View style={styles.titleHeadLine}>
        <Text style={styles.headLine}>Todos</Text>
      </View>
      {todoItems.length === 0 ? (
        <View style={styles.emptyState} testID="todo-empty-state">
          <Text style={styles.emptyTitle}>No todos yet</Text>
          <Text style={styles.emptyCopy}>Add your first todo above. It will be saved on this device.</Text>
        </View>
      ) : (
        <FlatList
          data={todoItems}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ListingTodo
              todo={item}
              onToggle={() => onToggleTodo(item.id)}
              onDelete={() => onDeleteTodo(item.id)}
            />
          )}
          testID="todo-list"
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flex: 1,
  },
  titleHeadLine: {
    marginBottom: 10,
  },
  headLine: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  emptyState: {
    backgroundColor: '#f2f2f2',
    borderRadius: 4,
    padding: 16,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  emptyCopy: {
    color: '#555',
  },
});

export default TodoList;
