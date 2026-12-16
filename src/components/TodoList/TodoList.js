import React, { Component } from 'react'
import { View, StyleSheet, Text, FlatList, ActivityIndicator } from 'react-native'

import { ListingTodo } from './ListingTodo'

class TodoList extends Component {
  renderContent = () => {
    let title = <Text style={styles.title}>Title: </Text>
    let description = <Text style={styles.title}>Description: </Text>

    if (this.props.isLoading) {
      return (
        <View style={styles.stateContainer}>
          <ActivityIndicator />
          <Text>Loading todos...</Text>
        </View>
      );
    }

    if (!this.props.todoList || this.props.todoList.length === 0) {
      return (
        <View style={styles.stateContainer}>
          <Text>No todos yet. Add one above to get started.</Text>
        </View>
      );
    }

    return (
      <FlatList
        data={this.props.todoList}
        renderItem={(info) => (
          <ListingTodo
            title={info.item.title}
            description={info.item.description}
            Headtitle={title}
            HeadDescription={description}
            onItemPress={() => this.props.handelOnPressTodo(info.item.id)}
          />
        )}
        keyExtractor={(item) => String(item.id)}
      />
    );
  }

  render() {
    return (
      <View style={styles.scrollViewContainer}>
        <View style={styles.titleHeadLine}>
          <Text style={styles.headLine}>Todos</Text>
        </View>
        <View style={styles.scrollViewContainer}>
          {this.renderContent()}
        </View>
      </View>
    )
  }
}

const styles = StyleSheet.create({
  scrollViewContainer: {
    width: "100%",
    flex: 1,
  },
  titleHeadLine: {
    marginBottom: 10,
  },
  headLine: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold'
  },
  stateContainer: {
    padding: 16,
    alignItems: 'center',
  },
});

export default TodoList;
