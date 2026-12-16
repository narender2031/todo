import React from 'react'
import { Modal, View, Text, StyleSheet, Button, ScrollView } from 'react-native'

const TodoDeatils = (props) => {
  const todo = props.selectedTodo;

  return (
    <Modal
      onRequestClose={props.oncloseRequest}
      animationType="slide"
      visible={todo !== null}
      >
      {todo ? (
        <View style={styles.container}>
          <View style={styles.titleContainer}>
            <Text>
              <Text style={styles.titleHead}>Title: </Text>
              {todo.title}
            </Text>
          </View>
          <View style={styles.descriptionContainer}>
            <ScrollView>
              <Text>
                <Text style={styles.titleHead}>Description: </Text>
                {todo.description}
              </Text>
            </ScrollView>
          </View>
        </View>
      ) : null}
      <View style={styles.buttonContainer}>
        <View style={styles.actionButtonStyle}>
          <Button
            title="Close"
            onPress={props.oncloseRequest}
            disabled={props.isMutating}
          />
        </View>
        <View style={styles.actionButtonStyle} >
          <Button
            title={props.isMutating ? 'Deleting...' : 'Delete Todo'}
            onPress={() => todo && props.onDeleteTodo(todo.id)}
            disabled={!todo || props.isMutating}
          />
        </View>
        <View style={styles.actionButtonStyle} >
          <Button
            title="Edit Todo"
            onPress={() => todo && props.onEditTodo(todo.id)}
            disabled={!todo || props.isMutating}
          />
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    margin: 8,
    paddingTop: 10,
  },
  titleHead: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  buttonContainer: {
    flex: 1,
    justifyContent: 'flex-start',
    margin: 8,
    paddingTop: 10,
  },
  actionButtonStyle: {
    marginBottom: 5,
    width: "100%",
  },
  titleContainer: {
    width: '100%',
    marginBottom: 5,
    backgroundColor: '#eee',
    padding: 20,
    justifyContent: 'flex-start',
  },
  descriptionContainer: {
    flex: 1,
    width: '100%',
    marginBottom: 5,
    backgroundColor: '#eee',
    padding: 20,
    justifyContent: 'flex-start',
  }
})

export default TodoDeatils;
